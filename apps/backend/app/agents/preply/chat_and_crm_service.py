import json
import re
from typing import Any

import redis.asyncio as aioredis
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.preply.profile_service import _lang_name
from app.models.entities import (
    ChatInteraction,
    Lesson,
    LessonSummary,
    Student,
    TutorProfile,
    User,
)
from app.schemas.preply_module2_3 import (
    ChatDraftRequest,
    ChatDraftResponse,
    ChatReplyOption,
    ExternalContentIdea,
    ExternalFunnelResponse,
    PostTrialFollowupOut,
    PostTrialFollowupRequest,
    StudentCreateRequest,
    StudentOut,
    StudentUpdateRequest,
    SuperTutorCriterion,
    SuperTutorMetricsIn,
    SuperTutorStatusOut,
    TrialBlueprintBlock,
    TrialBlueprintOut,
    TrialBlueprintRequest,
)
from app.services.arvan_router import ArvanCloudRouter, ModelTask
from app.services.policy_guardrail import check_text_policy
from app.services.quota_service import reserve_module_quota


def _extract_json_value(raw: str) -> Any | None:
    """Robustly extracts a JSON array or object even when wrapped in markdown fences."""
    text = (raw or "").strip()
    if not text:
        return None
    fenced = re.search(r"```(?:json)?\s*([\s\S]*?)```", text, re.IGNORECASE)
    if fenced:
        text = fenced.group(1).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    for open_ch, close_ch in (("[", "]"), ("{", "}")):
        start = text.find(open_ch)
        end = text.rfind(close_ch)
        if start != -1 and end > start:
            try:
                return json.loads(text[start : end + 1])
            except json.JSONDecodeError:
                continue
    return None


def _fallback_chat_replies(student_msg: str, target_lang: str, student_name: str | None) -> list[dict[str, str]]:
    greeting = f"Hi {student_name}!" if student_name else "Hi there!"
    return [
        {
            "label": "گزینه ۱: گرم + فیلتر جدیت شاگرد (پیشنهادی)",
            "strategy": "pre_trial_qualifier",
            "text": (
                f"{greeting} Thanks so much for reaching out! I'd love to help you reach your {target_lang} goal. "
                f"Before we book our trial lesson, could you share your current level and how many lessons per week you're planning to take?"
            ),
        },
        {
            "label": "گزینه ۲: کوتاه و دعوت مستقیم به جلسه ۲۵ دقیقه‌ای",
            "strategy": "direct_trial_invite",
            "text": (
                f"{greeting} That matches my specialty well. Feel free to book a 25-minute trial lesson on my Preply calendar — "
                f"we'll do a quick level check and map out a clear 4-week study plan together!"
            ),
        },
        {
            "label": "گزینه ۳: رسمی و ساختاریافته (مناسب شاگردان کاری/آزمون)",
            "strategy": "structured_pro",
            "text": (
                f"{greeting} Thank you for your message. I work with learners on structured {target_lang} speaking and practical progress. "
                f"Let me know your target deadline so I can prepare a tailored diagnostic trial session for you."
            ),
        },
    ]


async def generate_safe_chat_replies(
    db: AsyncSession,
    redis_client: aioredis.Redis,
    user: User,
    payload: ChatDraftRequest,
) -> ChatDraftResponse:
    reservation = await reserve_module_quota(
        db=db,
        redis_client=redis_client,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_2_chat",
        amount=1,
    )

    prof = (await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))).scalar_one_or_none()
    target_lang = _lang_name(prof.target_language) if prof else "English"

    router = ArvanCloudRouter()
    system_prompt = (
        "You are Veloa Preply Chat Copilot. Return ONLY a raw JSON array (no markdown fences) of 3 concise, warm, "
        "professional reply options: "
        '[{"label": "short Persian label explaining strategy", "strategy": "pre_trial_qualifier|direct_trial_invite|structured_pro", '
        '"text": "reply written in the natural language of the student message / target language"}]. '
        "Qualify the student's goal & commitment before a trial lesson. "
        "STRICT RULE: NEVER include phone numbers, emails, URLs, social media handles, or off-platform payment/chat suggestions."
    )
    user_prompt = (
        f"Target language taught: {target_lang}. "
        f"Student name: {payload.student_name or 'Student'}. "
        f"Student message: {payload.student_message}"
    )

    llm_res = await router.complete_chat(
        db=db,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_2_chat",
        task=ModelTask.FAST_CHAT,
        model_tier=reservation.model_tier,
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        max_tokens=900,
    )

    raw_options: list[dict[str, str]]
    if llm_res.is_mock:
        raw_options = _fallback_chat_replies(payload.student_message, target_lang, payload.student_name)
    else:
        parsed = _extract_json_value(llm_res.content)
        if isinstance(parsed, dict) and isinstance(parsed.get("replies"), list):
            parsed = parsed["replies"]
        raw_options = (
            parsed
            if isinstance(parsed, list) and parsed and all(isinstance(x, dict) and x.get("text") for x in parsed)
            else _fallback_chat_replies(payload.student_message, target_lang, payload.student_name)
        )

    # Mandatory deterministic Policy Guardrail on every reply
    checked_options: list[ChatReplyOption] = []
    warnings: list[str] = []
    any_blocked = False

    # Also warn if the incoming student message tried to push off-platform
    incoming_check = check_text_policy(payload.student_message, agent_code="preply_tutor")
    if not incoming_check.passed:
        warnings.append(
            "هشدار: پیام شاگرد شامل لینک یا اطلاعات تماس/خارج از پلتفرم است — هرگز خارج از Preply پاسخ ندهید."
        )

    for opt in raw_options:
        text_val = str(opt.get("text", ""))
        check = check_text_policy(text_val, agent_code="preply_tutor")
        if not check.passed:
            any_blocked = True
            for v in check.violations:
                warnings.append(f"{v.rule_code}: {v.description}")
        checked_options.append(
            ChatReplyOption(
                label=str(opt.get("label", "پیشنهاد پاسخ")),
                strategy=str(opt.get("strategy", "qualifier")),
                text=check.sanitized_text,
                policy_passed=check.passed,
            )
        )

    interaction = ChatInteraction(
        user_id=user.id,
        student_id=payload.student_id,
        agent_code="preply_tutor",
        source_channel=payload.source_channel,
        student_message=payload.student_message,
        suggested_replies=[o.model_dump() for o in checked_options],
        policy_blocked=any_blocked,
    )
    db.add(interaction)
    await db.flush()

    return ChatDraftResponse(
        interaction_id=interaction.id,
        replies=checked_options,
        policy_check_passed=not any_blocked,
        policy_warnings=warnings,
        quota_remaining=reservation.remaining_after,
        model_used=llm_res.model_id,
    )


async def get_weekly_external_funnel(db: AsyncSession, user: User) -> ExternalFunnelResponse:
    prof = (await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))).scalar_one_or_none()
    target_lang = _lang_name(prof.target_language) if prof else "English"
    niche = f"Structured {target_lang} Speaking & Career Growth"

    ideas = [
        ExternalContentIdea(
            platform="Instagram Reel / TikTok (40 ثانیه)",
            hook=f"۳ اشتباه رایج در مکالمه {target_lang} که حتی سطح متوسط‌ها هم تکرار می‌کنند!",
            script=(
                f"ثانیه ۰–۵: قلاب مستقیم با یک جمله غلط پرتکرار در {target_lang}.\n"
                f"ثانیه ۵–۳۰: نمایش نسخه طبیعی و حرفه‌ای + یک مثال واقعی محیط کار.\n"
                f"ثانیه ۳۰–۴۰: اگر می‌خواهی همین هفته با نقشه ۴ هفته‌ای مکالمه‌ات را باز کنی، لینک کلاس آزمایشی Preply در بیو هست."
            ),
            cta="لینک مستقیم پروفایل Preply در بیو + کلمه «Trial» در کامنت",
        ),
        ExternalContentIdea(
            platform="YouTube Short (55 ثانیه)",
            hook=f"چطور در یک مصاحبه شغلی به زبان {target_lang} در ۱۰ ثانیه اول اعتمادبه‌نفس بسازیم؟",
            script=(
                f"معرفی ساختار ۳ جمله‌ای پاسخ به سوال 'Tell me about yourself' به زبان {target_lang} "
                f"با نمایش زیرنویس دوزبانه و دعوت به جلسه ارزیابی ۲۵ دقیقه‌ای."
            ),
            cta="لینک پروفایل Preply در دیسکریپشن و کامنت پین‌شده",
        ),
        ExternalContentIdea(
            platform="LinkedIn Post (پست متنی تخصصی)",
            hook=f"چرا بسیاری از متخصصان با وجود دانش گرامر، در جلسات آنلاین {target_lang} سکوت می‌کنند؟",
            script=(
                f"تحلیل کوتاه در ۴ بولت درباره فاصله بین «خواندن» و «صحبت کردن زیر فشار جلسه»، "
                f"معرفی متد ۳ بخشی کلاس‌های ۱-به-۱ شما و دعوت از متخصصان برای رزرو جلسه آزمایشی."
            ),
            cta="لینک مستقیم رزرو Trial در اولین کامنت",
        ),
    ]
    return ExternalFunnelResponse(niche=niche, weekly_ideas=ideas)


async def create_student(db: AsyncSession, user: User, payload: StudentCreateRequest) -> StudentOut:
    student = Student(
        user_id=user.id,
        agent_code="preply_tutor",
        display_name=payload.display_name,
        goal_summary=payload.goal_summary,
        cefr_level=payload.cefr_level,
        funnel_stage=payload.funnel_stage,
    )
    db.add(student)
    await db.flush()
    return StudentOut(
        id=student.id,
        display_name=student.display_name,
        goal_summary=student.goal_summary,
        cefr_level=student.cefr_level,
        funnel_stage=student.funnel_stage,
        review_requested=student.review_requested,
        created_at=student.created_at,
    )


async def list_students(db: AsyncSession, user: User) -> list[StudentOut]:
    rows = (
        await db.execute(
            select(Student)
            .where(Student.user_id == user.id, Student.agent_code == "preply_tutor")
            .order_by(Student.created_at.desc())
        )
    ).scalars().all()
    return [
        StudentOut(
            id=s.id,
            display_name=s.display_name,
            goal_summary=s.goal_summary,
            cefr_level=s.cefr_level,
            funnel_stage=s.funnel_stage,
            review_requested=s.review_requested,
            created_at=s.created_at,
        )
        for s in rows
    ]


async def update_student(
    db: AsyncSession,
    user: User,
    student_id: str,
    payload: StudentUpdateRequest,
) -> StudentOut:
    student = (
        await db.execute(select(Student).where(Student.id == student_id, Student.user_id == user.id))
    ).scalar_one_or_none()
    if student is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    if payload.goal_summary is not None:
        student.goal_summary = payload.goal_summary
    if payload.cefr_level is not None:
        student.cefr_level = payload.cefr_level
    if payload.funnel_stage is not None:
        student.funnel_stage = payload.funnel_stage
    if payload.review_requested is not None:
        student.review_requested = payload.review_requested

    await db.flush()
    return StudentOut(
        id=student.id,
        display_name=student.display_name,
        goal_summary=student.goal_summary,
        cefr_level=student.cefr_level,
        funnel_stage=student.funnel_stage,
        review_requested=student.review_requested,
        created_at=student.created_at,
    )


async def generate_trial_blueprint(
    db: AsyncSession,
    redis_client: aioredis.Redis,
    user: User,
    payload: TrialBlueprintRequest,
) -> TrialBlueprintOut:
    student = (
        await db.execute(select(Student).where(Student.id == payload.student_id, Student.user_id == user.id))
    ).scalar_one_or_none()
    if student is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    reservation = await reserve_module_quota(
        db=db,
        redis_client=redis_client,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_3_crm",
        amount=1,
    )

    prof = (await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))).scalar_one_or_none()
    target_lang = _lang_name(prof.target_language) if prof else "English"
    dur = payload.duration_minutes
    is_short = dur <= 30
    goal_label = student.goal_summary or "تقویت مکالمه و اعتمادبه‌نفس"

    router = ArvanCloudRouter()
    llm_res = await router.complete_chat(
        db=db,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_3_crm",
        task=ModelTask.CRM_PLAN,
        model_tier=reservation.model_tier,
        system_prompt=(
            "You are Veloa Preply Trial Conversion Architect. Return ONLY a raw JSON object (no markdown fences) with:\n"
            '{"blocks": [{"minute_range": "00:00 – 05:00", "title": "Persian title", '
            '"script_prompts": ["specific actionable prompt in Persian + target-language sample phrase"], '
            '"goal": "Persian conversion goal"}], "conversion_tip": "specific Persian conversion tip"}.\n'
            "Create 3 tailored time-boxed blocks totaling the exact lesson duration, directly customized to the student's CEFR level, target language, and goal."
        ),
        user_prompt=(
            f"Target Language: {target_lang}, Student: {student.display_name}, "
            f"Level: {student.cefr_level or 'A2'}, Goal: {goal_label}, Duration: {dur} minutes."
        ),
        max_tokens=1100,
    )

    fallback_blocks = [
        TrialBlueprintBlock(
            minute_range="00:00 – 05:00" if is_short else "00:00 – 10:00",
            title="یخ‌شکنی و کشف درد اصلی شاگرد",
            script_prompts=[
                f"از {student.display_name} بپرس دقیقاً چه موقعیتی باعث استرسش در صحبت کردن می‌شود ({goal_label}).",
                "مهلت زمانی و تعداد جلسات دلخواه در هفته را مشخص کن.",
            ],
            goal="ساخت اعتماد و کشف دقیق سطح مکالمه بدون آزمون خشک",
        ),
        TrialBlueprintBlock(
            minute_range="05:00 – 18:00" if is_short else "10:00 – 35:00",
            title="مینی‌درس کاربردی (ایجاد حس «الان یاد گرفتم!»)",
            script_prompts=[
                f"یک سناریوی واقعی متناسب با سطح {student.cefr_level or 'A2'} و هدف «{goal_label}» اجرا کن.",
                "حداکثر ۳ غلط پرتکرار شاگرد را نرم اصلاح کن و ۲ عبارت طبیعی‌تر جایگزین بده.",
            ],
            goal="شاگرد باید قبل از پایان Trial یک پیشرفت ملموس حس کند",
        ),
        TrialBlueprintBlock(
            minute_range="18:00 – 25:00" if is_short else "35:00 – 50:00",
            title="جمع‌بندی + ارائه نقشه ۴ هفته‌ای و پیشنهاد اشتراک",
            script_prompts=[
                "۲ نقطه قوت و ۲ حوزه قابل بهبود سریع شاگرد را نام ببر.",
                "نقشه ۴ هفته‌ای را بگو و پیشنهاد بده: «با ۲ جلسه در هفته طی ماه اول به این نقطه می‌رسیم؛ بعد از کلاس برنامه مکتوبش را در چت Preply برایت می‌فرستم.»",
            ],
            goal="تبدیل جلسه Trial به اشتراک ۲۸ روزه (>50% هدف Super Tutor)",
        ),
    ]
    conversion_tip = (
        "بلافاصله پس از پایان کلاس، برنامه مطالعاتی زیر ۲۴ ساعت را ارسال کنید تا شاخص Trial Follow-up (>80%) و نرخ تبدیل بالا بماند."
    )

    blocks = fallback_blocks
    if not llm_res.is_mock:
        parsed = _extract_json_value(llm_res.content)
        if isinstance(parsed, dict) and isinstance(parsed.get("blocks"), list) and parsed["blocks"]:
            ai_blocks: list[TrialBlueprintBlock] = []
            for item in parsed["blocks"]:
                if isinstance(item, dict) and item.get("title"):
                    prompts_raw = item.get("script_prompts") or []
                    prompts = [str(p) for p in prompts_raw if str(p).strip()] or [str(item.get("goal", ""))]
                    ai_blocks.append(
                        TrialBlueprintBlock(
                            minute_range=str(item.get("minute_range", "00:00 – 10:00")),
                            title=str(item.get("title")),
                            script_prompts=prompts,
                            goal=str(item.get("goal", "")),
                        )
                    )
            if ai_blocks:
                blocks = ai_blocks
            if isinstance(parsed.get("conversion_tip"), str) and parsed["conversion_tip"].strip():
                conversion_tip = parsed["conversion_tip"].strip()

    lesson = Lesson(
        user_id=user.id,
        student_id=student.id,
        lesson_type="trial",
        duration_minutes=dur,
        trial_blueprint={"blocks": [b.model_dump() for b in blocks]},
        status="scheduled",
    )
    if student.funnel_stage == "inquiry":
        student.funnel_stage = "trial_booked"
    db.add(lesson)
    await db.flush()

    return TrialBlueprintOut(
        lesson_id=lesson.id,
        student_id=student.id,
        duration_minutes=dur,
        blocks=blocks,
        conversion_tip=conversion_tip,
        quota_remaining=reservation.remaining_after,
        model_used=llm_res.model_id,
    )


async def generate_post_trial_followup(
    db: AsyncSession,
    user: User,
    lesson_id: str,
    payload: PostTrialFollowupRequest,
) -> PostTrialFollowupOut:
    lesson = (
        await db.execute(select(Lesson).where(Lesson.id == lesson_id, Lesson.user_id == user.id))
    ).scalar_one_or_none()
    if lesson is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")

    student = (await db.execute(select(Student).where(Student.id == lesson.student_id))).scalar_one()

    prof = (await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))).scalar_one_or_none()
    target_lang = _lang_name(prof.target_language) if prof else "English"

    router = ArvanCloudRouter()
    llm_res = await router.complete_chat(
        db=db,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_3_crm",
        task=ModelTask.CRM_PLAN,
        model_tier=(user.preferred_model_tier or "economic"),
        system_prompt=(
            "You are Veloa Preply Post-Trial Coach. Return ONLY a raw JSON object (no markdown fences) with:\n"
            '{"followup_message": "warm personalized message in the target language with 4-week roadmap and NO external links/contact details", '
            '"vocabulary_list": [{"term": "phrase", "note": "short explanation"}], '
            '"grammar_fixes": [{"mistake": "learner error", "correction": "natural form"}], '
            '"homework_plan": "concrete 15-min homework task"}'
        ),
        user_prompt=(
            f"Target Language: {target_lang}, Student: {student.display_name}, "
            f"Level: {student.cefr_level or 'A2'}, Goal: {student.goal_summary or 'Speaking'}, "
            f"Tutor trial notes: {payload.tutor_notes}"
        ),
        max_tokens=900,
    )

    followup_msg = (
        f"Hi {student.display_name}! It was a pleasure meeting you in our trial lesson today. "
        f"Based on what we practiced ({payload.tutor_notes[:120]}), I've put together your 4-week roadmap:\n"
        f"- Week 1–2: Core speaking fluency & fixing recurring grammar patterns\n"
        f"- Week 3–4: Real-life roleplays tailored to your exact goal\n\n"
        f"I recommend 2 lessons per week on Preply to keep steady momentum. Ready whenever you'd like to activate your subscription!"
    )
    vocab = [
        {"term": "Key Phrase #1", "note": "Extracted from tutor trial notes"},
        {"term": "Key Phrase #2", "note": "Natural expression to reuse next lesson"},
    ]
    fixes = [{"mistake": "Common trial pattern", "correction": "Natural target-language structure"}]
    homework = (
        f"Prepare 5 short sentences using today's feedback ({payload.tutor_notes[:90]}) "
        f"so we can review them in the first 5 minutes of our next session."
    )

    if not llm_res.is_mock:
        parsed = _extract_json_value(llm_res.content)
        if isinstance(parsed, dict):
            if isinstance(parsed.get("followup_message"), str) and parsed["followup_message"].strip():
                followup_msg = parsed["followup_message"].strip()
            if isinstance(parsed.get("vocabulary_list"), list) and parsed["vocabulary_list"]:
                vocab = [
                    {"term": str(v.get("term", "")), "note": str(v.get("note", ""))}
                    for v in parsed["vocabulary_list"]
                    if isinstance(v, dict) and v.get("term")
                ] or vocab
            if isinstance(parsed.get("grammar_fixes"), list) and parsed["grammar_fixes"]:
                fixes = [
                    {"mistake": str(g.get("mistake", "")), "correction": str(g.get("correction", ""))}
                    for g in parsed["grammar_fixes"]
                    if isinstance(g, dict) and g.get("mistake")
                ] or fixes
            if isinstance(parsed.get("homework_plan"), str) and parsed["homework_plan"].strip():
                homework = parsed["homework_plan"].strip()

    policy = check_text_policy(followup_msg, agent_code="preply_tutor")

    existing_summary = (
        await db.execute(select(LessonSummary).where(LessonSummary.lesson_id == lesson.id))
    ).scalar_one_or_none()
    if existing_summary:
        existing_summary.vocabulary_list = vocab
        existing_summary.grammar_fixes = fixes
        existing_summary.homework_plan = homework
        existing_summary.followup_message = policy.sanitized_text
    else:
        db.add(
            LessonSummary(
                lesson_id=lesson.id,
                vocabulary_list=vocab,
                grammar_fixes=fixes,
                homework_plan=homework,
                followup_message=policy.sanitized_text,
                sent_within_24h=False,
            )
        )

    lesson.status = "completed"
    if student.funnel_stage in ("inquiry", "trial_booked"):
        student.funnel_stage = "trial_done"
    await db.flush()

    return PostTrialFollowupOut(
        lesson_id=lesson.id,
        vocabulary_list=vocab,
        grammar_fixes=fixes,
        homework_plan=homework,
        followup_message=policy.sanitized_text,
        policy_check_passed=policy.passed,
        model_used=llm_res.model_id,
    )


def evaluate_super_tutor_metrics(raw: dict[str, Any]) -> SuperTutorStatusOut:
    m = SuperTutorMetricsIn(**raw) if raw else SuperTutorMetricsIn()
    criteria = [
        SuperTutorCriterion(
            key="lessons_90d",
            label_fa="تعداد کلاس‌های ۹۰ روزه",
            current_value=f"{m.lessons_90d} / 40",
            target_label="حداقل ۴۰ کلاس",
            met=m.lessons_90d >= 40,
        ),
        SuperTutorCriterion(
            key="avg_rating",
            label_fa="میانگین امتیاز مدرس",
            current_value=f"{m.avg_rating:.1f} ★",
            target_label="۴.۸ به بالا",
            met=m.avg_rating >= 4.8,
        ),
        SuperTutorCriterion(
            key="trial_conversion_pct",
            label_fa="نرخ تبدیل Trial به اشتراک",
            current_value=f"{m.trial_conversion_pct:.0f}%",
            target_label="حداقل ۵۰٪",
            met=m.trial_conversion_pct >= 50.0,
        ),
        SuperTutorCriterion(
            key="response_24h_pct",
            label_fa="پاسخ‌گویی زیر ۲۴ ساعت",
            current_value=f"{m.response_24h_pct:.0f}%",
            target_label="حداقل ۸۰٪",
            met=m.response_24h_pct >= 80.0,
        ),
        SuperTutorCriterion(
            key="followup_24h_pct",
            label_fa="پیگیری ۲۴ ساعته بعد از Trial",
            current_value=f"{m.followup_24h_pct:.0f}%",
            target_label="حداقل ۸۰٪",
            met=m.followup_24h_pct >= 80.0,
        ),
        SuperTutorCriterion(
            key="classroom_usage_pct",
            label_fa="استفاده از Preply Classroom",
            current_value=f"{m.classroom_usage_pct:.0f}%",
            target_label="حداقل ۸۰٪",
            met=m.classroom_usage_pct >= 80.0,
        ),
        SuperTutorCriterion(
            key="unexcused_absences",
            label_fa="غیبت بدون اطلاع",
            current_value=str(m.unexcused_absences),
            target_label="۰ غیبت",
            met=m.unexcused_absences == 0,
        ),
        SuperTutorCriterion(
            key="trial_cancel_pct",
            label_fa="کنسلی/جابه‌جایی Trial توسط مدرس",
            current_value=f"{m.trial_cancel_pct:.0f}%",
            target_label="حداکثر ۵٪",
            met=m.trial_cancel_pct <= 5.0,
        ),
        SuperTutorCriterion(
            key="regular_cancel_pct",
            label_fa="کنسلی/جابه‌جایی کلاس عادی",
            current_value=f"{m.regular_cancel_pct:.0f}%",
            target_label="حداکثر ۲۰٪",
            met=m.regular_cancel_pct <= 20.0,
        ),
    ]
    met_count = sum(1 for c in criteria if c.met)
    readiness_pct = int(round((met_count / len(criteria)) * 100))

    actions: list[str] = []
    if m.lessons_90d < 40:
        actions.append(f"فقط {40 - m.lessons_90d} کلاس دیگر تا رسیدن به حدنصاب ۴۰ جلسه ۹۰ روزه باقی مانده است.")
    if m.trial_conversion_pct < 50:
        actions.append("پیش از جلسه Trial با پاسخ‌ساز ماژول ۲ شاگردها را فیلتر کنید و برنامه ۲۴ ساعته بفرستید.")
    if m.response_24h_pct < 80:
        actions.append("بات تلگرام Veloa را فعال نگه دارید تا سرعت پاسخ شما زیر ۵ دقیقه بماند.")
    if not actions:
        actions.append("عالی! تمام معیارهای Super Tutor برقرار است — اول ماه میلادی آینده نشان برای شما ارزیابی می‌شود.")

    return SuperTutorStatusOut(
        overall_readiness_pct=readiness_pct,
        is_eligible_now=met_count == len(criteria),
        criteria=criteria,
        action_items=actions,
        cancellation_guard_tip=(
            "قانون طلایی حفظ آمار: هر وقت شاگرد در چت خواست کلاس را کنسل یا جابه‌جا کند، حتماً گزینه "
            "«Student asked to cancel/reschedule» را بزنید تا به نرخ کنسلی شما اضافه نشود."
        ),
        raw_metrics=m.model_dump(),
    )
