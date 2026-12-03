import base64
import json
import re

import redis.asyncio as aioredis
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import Lesson, LessonSummary, StudentMemory, User
from app.schemas.preply_live import (
    LiveAudioChunkRequest,
    LiveFinalizeRequest,
    LiveFinalizeResponse,
    LiveUtteranceRequest,
    LiveUtteranceResponse,
    LiveWhisperCard,
)
from app.services.arvan_router import ArvanCloudRouter, ModelTask
from app.services.policy_guardrail import check_text_policy
from app.services.quota_service import reserve_module_quota

# Fast deterministic learner mistake patterns for sub-200ms visual Whisper Cards (complemented by LLM)
_QUICK_ERROR_PATTERNS: list[tuple[re.Pattern[str], str, str]] = [
    (
        re.compile(r"(?i)\bi\s+am\s+agree\b"),
        "I am agree",
        "I agree (without 'am')",
    ),
    (
        re.compile(r"(?i)\bi\s+go\s+yesterday\b"),
        "I go yesterday",
        "I went yesterday (past simple)",
    ),
    (
        re.compile(r"(?i)\bmake\s+(?:my\s+)?homework\b"),
        "make homework",
        "do homework (collocation: do + task)",
    ),
    (
        re.compile(r"(?i)\binformations\b"),
        "informations",
        "information (uncountable noun)",
    ),
    (
        re.compile(r"(?i)\bexplain\s+me\b"),
        "explain me",
        "explain to me",
    ),
]


def _extract_quick_cards(
    *,
    speaker: str,
    text: str,
    elapsed_seconds: int,
    lesson_type: str,
    request_rescue: bool,
) -> list[LiveWhisperCard]:
    cards: list[LiveWhisperCard] = []
    lower = text.lower()

    # 1. Live Error Catcher (only on student utterances)
    if speaker == "student":
        for pattern, wrong, fix in _QUICK_ERROR_PATTERNS:
            if pattern.search(text):
                cards.append(
                    LiveWhisperCard(
                        card_type="error_catcher",
                        title_fa="شکارچی اشتباه شاگرد",
                        body=f"❌ {wrong}\n✅ {fix}",
                        copy_text=fix.split(" (")[0],
                        pronunciation_word=fix.split(" (")[0],
                    )
                )

    # 2. Instant Grammar / Vocab Answer
    if any(
        cue in lower
        for cue in ("difference between", "make and do", "what does", "how do you say", "why do we use", "فرق")
    ):
        if "make" in lower and "do" in lower:
            cards.append(
                LiveWhisperCard(
                    card_type="instant_answer",
                    title_fa="پاسخ فوری سوال گرامری",
                    body="MAKE = ساختن نتیجه جدید (make a decision, make coffee)\nDO = انجام کار/وظیفه (do homework, do business)",
                    copy_text="Make = create something new (make a plan). Do = perform a task (do homework).",
                )
            )
        else:
            cards.append(
                LiveWhisperCard(
                    card_type="instant_answer",
                    title_fa="پاسخ فوری سوال شاگرد",
                    body="توضیح ساده: یک مثال روزمره و یک مثال کاری بدهید و از شاگرد بخواهید جمله مشابه بسازد.",
                    copy_text="Great question! Let's compare two real-life examples and build one sentence together.",
                )
            )

    # 3. Conversation Rescue
    if request_rescue or len(cards) == 0:
        cards.append(
            LiveWhisperCard(
                card_type="conversation_rescue",
                title_fa="پیشنهاد ادامه مکالمه",
                body='"What is one real situation this week where you want to use this expression?"',
                copy_text="What is one real situation this week where you want to use this expression?",
            )
        )

    # 4. Trial Lesson Timer Coach
    if lesson_type == "trial":
        if 840 <= elapsed_seconds <= 1140:
            cards.append(
                LiveWhisperCard(
                    card_type="trial_timer",
                    title_fa="⏱ مربی جلسه Trial (دقیقه ۱۵)",
                    body="الان زمان جمع‌بندی ۲ نکته مثبت + ارائه نقشه ۴ هفته‌ای و پیشنهاد اشتراک ۲ جلسه در هفته است.",
                )
            )
        elif elapsed_seconds >= 1200:
            cards.append(
                LiveWhisperCard(
                    card_type="trial_timer",
                    title_fa="⏱ جمع‌بندی پایانی Trial",
                    body="به شاگرد بگویید تا زیر ۲۴ ساعت برنامه مطالعاتی اختصاصی را در چت Preply می‌فرستید.",
                )
            )

    return cards[:4]


async def process_live_utterance(
    db: AsyncSession,
    redis_client: aioredis.Redis,
    user: User,
    payload: LiveUtteranceRequest,
) -> LiveUtteranceResponse:
    reservation = await reserve_module_quota(
        db=db,
        redis_client=redis_client,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_4_live_audio",
        amount=payload.duration_seconds,
    )

    router = ArvanCloudRouter()
    llm_res = await router.complete_chat(
        db=db,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_4_live_audio",
        task=ModelTask.LIVE_CARD,
        model_tier=reservation.model_tier,
        system_prompt=(
            "You are a sub-second live language teaching copilot. Given a single utterance from a live Preply class, "
            "return a JSON list of concise whisper cards [{card_type, title_fa, body, copy_text}]."
        ),
        user_prompt=f"Speaker: {payload.speaker} | Target: {payload.target_language} | Text: {payload.text}",
        max_tokens=220,
    )

    cards = _extract_quick_cards(
        speaker=payload.speaker,
        text=payload.text,
        elapsed_seconds=payload.elapsed_lesson_seconds,
        lesson_type=payload.lesson_type,
        request_rescue=payload.request_rescue,
    )
    if not llm_res.is_mock:
        try:
            parsed = json.loads(llm_res.content)
            if isinstance(parsed, list) and parsed:
                cards = [LiveWhisperCard(**item) for item in parsed[:4]]
        except (json.JSONDecodeError, ValueError):
            pass

    return LiveUtteranceResponse(
        transcript=payload.text,
        speaker=payload.speaker,
        audio_engine=reservation.audio_engine,
        cards=cards,
        quota_seconds_remaining=reservation.remaining_after,
        model_used=llm_res.model_id,
    )


async def process_live_audio_chunk(
    db: AsyncSession,
    redis_client: aioredis.Redis,
    user: User,
    payload: LiveAudioChunkRequest,
) -> LiveUtteranceResponse:
    """
    Pro Whisper-1 Audio Path (Zero Audio Storage):
    Only allowed when user holds an active `whisper_1` entitlement (Audio Pack or verified 3-min Whisper preview).
    """
    reservation = await reserve_module_quota(
        db=db,
        redis_client=redis_client,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_4_live_audio",
        amount=payload.duration_seconds,
    )
    if reservation.audio_engine != "whisper_1":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "Your active plan uses free browser speech recognition (browser_web_speech). "
                "Purchase a Module 4 Audio Pack to enable dual-channel Whisper-1 transcription."
            ),
        )

    try:
        raw_bytes = base64.b64decode(payload.audio_base64, validate=True)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid base64 audio payload") from exc

    router = ArvanCloudRouter()
    transcript, _ = await router.transcribe_ephemeral_audio(
        db=db,
        user_id=user.id,
        agent_code="preply_tutor",
        audio_bytes=raw_bytes,
        duration_seconds=payload.duration_seconds,
        language=payload.target_language,
    )
    # Explicitly drop raw bytes reference immediately after ephemeral STT
    del raw_bytes

    cards = _extract_quick_cards(
        speaker=payload.speaker,
        text=transcript,
        elapsed_seconds=payload.elapsed_lesson_seconds,
        lesson_type=payload.lesson_type,
        request_rescue=False,
    )
    return LiveUtteranceResponse(
        transcript=transcript,
        speaker=payload.speaker,
        audio_engine="whisper_1",
        cards=cards,
        quota_seconds_remaining=reservation.remaining_after,
        model_used="Whisper-1",
    )


async def finalize_live_lesson(
    db: AsyncSession,
    user: User,
    payload: LiveFinalizeRequest,
) -> LiveFinalizeResponse:
    student_turns = [t.text for t in payload.turns if t.speaker == "student"]
    combined = " ".join(student_turns)

    fixes: list[dict[str, str]] = []
    for pattern, wrong, fix in _QUICK_ERROR_PATTERNS:
        if pattern.search(combined):
            fixes.append({"mistake": wrong, "correction": fix})
    if not fixes:
        fixes.append({"mistake": "Natural phrasing opportunity", "correction": "Use full linking expressions from today's practice"})

    vocab = [
        {"term": "Key takeaway #1", "note": f"Practiced during live {payload.target_language.upper()} lesson"},
        {"term": "Key takeaway #2", "note": "Review aloud 3 times before next class"},
    ]
    homework = (
        f"Write 4 short sentences using today's corrections ({fixes[0]['correction']}) "
        f"and be ready to share them at the start of our next session."
    )
    followup_raw = (
        f"Hi {payload.student_name}! Great energy in our lesson today. "
        f"Here is your quick recap:\n"
        f"• Key correction: {fixes[0]['mistake']} -> {fixes[0]['correction']}\n"
        f"• Homework: {homework}\n"
        f"See you in our next lesson on Preply!"
    )
    policy = check_text_policy(followup_raw, agent_code="preply_tutor")

    # Save LessonSummary if linked to a Lesson
    if payload.lesson_id:
        lesson = (
            await db.execute(select(Lesson).where(Lesson.id == payload.lesson_id, Lesson.user_id == user.id))
        ).scalar_one_or_none()
        if lesson:
            lesson.status = "completed"
            existing = (
                await db.execute(select(LessonSummary).where(LessonSummary.lesson_id == lesson.id))
            ).scalar_one_or_none()
            if existing:
                existing.vocabulary_list = vocab
                existing.grammar_fixes = fixes
                existing.homework_plan = homework
                existing.followup_message = policy.sanitized_text
            else:
                db.add(
                    LessonSummary(
                        lesson_id=lesson.id,
                        vocabulary_list=vocab,
                        grammar_fixes=fixes,
                        homework_plan=homework,
                        followup_message=policy.sanitized_text,
                    )
                )

    # Embed concise educational memory (NO raw audio!) using ArvanCloud Bge-m3 (1024-dim)
    memory_saved = False
    embedding_dim = 0
    if payload.student_id:
        router = ArvanCloudRouter()
        memory_text = f"Live lesson with {payload.student_name}: fixes={fixes[0]['correction']}; homework={homework}"
        vec = await router.create_embedding(
            db=db,
            user_id=user.id,
            agent_code="preply_tutor",
            text=memory_text,
        )
        embedding_dim = len(vec)
        db.add(
            StudentMemory(
                user_id=user.id,
                student_id=payload.student_id,
                memory_text=memory_text,
                embedding_json=vec,
            )
        )
        memory_saved = True

    await db.flush()
    return LiveFinalizeResponse(
        lesson_id=payload.lesson_id,
        vocabulary_list=vocab,
        grammar_fixes=fixes,
        homework_plan=homework,
        followup_message=policy.sanitized_text,
        policy_check_passed=policy.passed,
        memory_saved=memory_saved,
        embedding_dimensions=embedding_dim,
    )
