from decimal import Decimal
import json
from typing import Any

import redis.asyncio as aioredis
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.preply.benchmarks import build_pricing_ladder, lookup_benchmark
from app.models.entities import ModuleEntitlement, ProfileDraft, Subscription, TutorProfile, User
from app.schemas.preply_module1 import ProfileDraftOut, ProfileGenerateRequest, TutorOnboardingRequest
from app.services.arvan_router import ArvanCloudRouter, ModelTask
from app.services.policy_guardrail import check_text_policy
from app.services.quota_service import mask_profile_draft_if_locked, reserve_module_quota

LANGUAGE_LABELS: dict[str, str] = {
    "en": "English",
    "de": "German",
    "fr": "French",
    "es": "Spanish",
    "it": "Italian",
    "fa": "Persian (Farsi)",
    "tr": "Turkish",
    "ar": "Arabic",
    "ru": "Russian",
    "zh": "Chinese",
    "ja": "Japanese",
    "ko": "Korean",
}

PREPLY_VIDEO_CHECKLIST: list[str] = [
    "مدت ویدیو بین ۳۰ ثانیه تا ۲ دقیقه (ایده‌آل: ۵۰ تا ۷۵ ثانیه) باشد.",
    "گوشی یا دوربین حتماً به‌صورت افقی (Landscape) قرار بگیرد؛ ویدیوی عمودی رد می‌شود.",
    "دوربین هم‌سطح چشم و کادر از سینه به بالا با نور روبه‌رو (پنجره یا رینگ‌لایت) باشد.",
    "پس‌زمینه مرتب و ساده، صدای شفاف بدون نویز محیط و لبخند صمیمی.",
    "هیچ شماره تماس، ایمیل، لینک یا آیدی شبکه اجتماعی در متن یا تصویر ویدیو نباشد.",
]


def _lang_name(code: str) -> str:
    return LANGUAGE_LABELS.get(code.strip().lower()[:2], code.strip().title())


def _compute_initial_audit(
    profile: TutorProfile,
    existing_headline: str | None,
    existing_bio: str | None,
) -> tuple[int, list[str]]:
    score = 32
    findings: list[str] = []

    if not existing_headline or len(existing_headline.strip()) < 25:
        findings.append("عنوان (Headline) بیش از حد کلی یا خالی است؛ شاگرد در نتایج سرچ دلیل متمایزی برای کلیک نمی‌بیند.")
    else:
        score += 14

    if not existing_bio or len(existing_bio.strip()) < 180:
        findings.append("ساختار ۴ بخشی استاندارد Preply (معرفی، تجربه و متد، انگیزه شاگرد، CTA) کامل پوشش داده نشده است.")
    else:
        score += 14

    if profile.preply_review_count == 0:
        findings.append("به دلیل داشتن ۰ ریویو، باید در ۲ هفته اول از نردبان قیمت ورودی و +۲۰ ساعت تقویم باز برای شکار New Tutor Boost استفاده کنید.")
    else:
        score += 15

    if not profile.is_native_speaker:
        findings.append("به‌عنوان مدرس غیربومی، استفاده از فیلتر زبان واسط (Also Speaks) و نیچ تخصصی مزیت رقابتی حیاتی شماست.")
    else:
        score += 10

    if existing_bio and not check_text_policy(existing_bio).passed:
        findings.append("هشدار فوری قوانین Preply: متن فعلی شامل اطلاعات تماس یا لینک ممنوعه است و خطر ریجکت/مخفی شدن دارد.")
        score = max(15, score - 20)

    return min(score, 85), findings


def _build_unfair_advantage(profile: TutorProfile) -> str:
    target = _lang_name(profile.target_language)
    native = _lang_name(profile.native_language)
    if not profile.is_native_speaker:
        return (
            f"مزیت زبان واسط (Also Speaks): توضیح مفاهیم سخت {target} برای زبان‌آموزان {native}-زبان "
            f"در سطوح A1–B1 + پوشش ساعات پیک در تایم‌زون {profile.timezone}."
        )
    return (
        f"تدریس بومی (Native) {target} با تمرکز بر ساختار شفاف و نقشه ۴ هفته‌ای برای شاگردان هدف در تایم‌زون {profile.timezone}."
    )


async def upsert_tutor_onboarding(
    db: AsyncSession,
    user: User,
    payload: TutorOnboardingRequest,
) -> TutorProfile:
    result = await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))
    profile = result.scalar_one_or_none()
    spoken = [item.model_dump() for item in payload.spoken_languages]

    if profile is None:
        profile = TutorProfile(
            user_id=user.id,
            agent_code="preply_tutor",
            target_language=payload.target_language.lower(),
            native_language=payload.native_language.lower(),
            spoken_languages=spoken,
            region_country=payload.region_country,
            timezone=payload.timezone,
            is_native_speaker=payload.is_native_speaker,
            experience_summary=payload.experience_summary,
            certifications=payload.certifications,
            current_hourly_usd=payload.current_hourly_usd,
            preply_review_count=payload.preply_review_count,
        )
        db.add(profile)
    else:
        profile.target_language = payload.target_language.lower()
        profile.native_language = payload.native_language.lower()
        profile.spoken_languages = spoken
        profile.region_country = payload.region_country
        profile.timezone = payload.timezone
        profile.is_native_speaker = payload.is_native_speaker
        profile.experience_summary = payload.experience_summary
        profile.certifications = payload.certifications
        profile.current_hourly_usd = payload.current_hourly_usd
        profile.preply_review_count = payload.preply_review_count

    await db.flush()
    return profile


async def _has_paid_mod1_access(db: AsyncSession, user_id: str) -> bool:
    stmt = (
        select(ModuleEntitlement)
        .join(Subscription, ModuleEntitlement.subscription_id == Subscription.id)
        .where(
            ModuleEntitlement.user_id == user_id,
            ModuleEntitlement.agent_code == "preply_tutor",
            ModuleEntitlement.module_code == "mod_1_profile",
            ModuleEntitlement.is_enabled.is_(True),
            Subscription.status == "active",
            ModuleEntitlement.billing_cycle.in_(["one_time", "monthly"]),
        )
    )
    return (await db.execute(stmt)).scalar_one_or_none() is not None


def _compose_structured_fallback(
    profile: TutorProfile,
    niche_title: str,
    recommended_price: float,
) -> dict[str, Any]:
    target = _lang_name(profile.target_language)
    native = _lang_name(profile.native_language)
    bridge_clause = (
        f" and explain tricky grammar clearly in {native} whenever needed"
        if not profile.is_native_speaker
        else " with natural idioms and real-world pronunciation coaching"
    )
    exp_line = (
        profile.experience_summary.strip()
        if profile.experience_summary and profile.experience_summary.strip()
        else f"structured 1-on-1 coaching focused on measurable speaking progress in {target}"
    )

    headline = f"Structured {target} Coach | {niche_title} & Clear 4-Week Roadmap"
    bio_sections = {
        "intro": (
            f"Hi! I help motivated learners build real confidence in {target} without feeling overwhelmed. "
            f"Based in {profile.region_country}, I tailor every session to your exact daily or career goals{bridge_clause}."
        ),
        "experience": (
            f"My teaching background centers on {exp_line}. "
            f"Every lesson follows a clean 3-part rhythm: warm-up speaking, one targeted skill upgrade, and instant feedback you can apply immediately."
        ),
        "motivation": (
            f"Instead of random textbook drills, you leave every class with a clear vocabulary recap, "
            f"personalized corrections, and a practical 4-week milestone plan designed around your schedule."
        ),
        "cta": (
            f"Book a 25-minute trial lesson with me today so we can assess your current {target} level "
            f"and build your personalized learning roadmap together!"
        ),
    }
    video_script = (
        f"[00:00–00:12 | Smile, eye-level camera]\n"
        f"Hello! If you want to speak {target} clearly and confidently for your goals, you are in the right place.\n\n"
        f"[00:12–00:38 | Teaching style & niche]\n"
        f"I specialize in {niche_title}. In our lessons, we focus on practical speaking from day one{bridge_clause}, "
        f"so you always know exactly what to improve next.\n\n"
        f"[00:38–00:55 | Clear CTA]\n"
        f"Book a trial lesson with me today, tell me your goal, and let's map out your first 4 weeks together. See you in class!"
    )
    return {
        "headline": headline[:180],
        "bio_sections": bio_sections,
        "video_script": video_script,
    }


def _serialize_draft_out(
    draft: ProfileDraft,
    profile: TutorProfile,
    benchmark: dict[str, Any],
    model_used: str,
    quota_remaining: int | None = None,
) -> ProfileDraftOut:
    pricing_ladder = build_pricing_ladder(benchmark, current_reviews=profile.preply_review_count)
    raw_payload = {
        "id": draft.id,
        "audit_score": draft.audit_score,
        "audit_findings": draft.audit_findings,
        "niche_title": draft.niche_title,
        "recommended_price": float(draft.recommended_price),
        "headline": draft.headline,
        "bio_sections": draft.bio_sections,
        "video_script": draft.video_script,
        "policy_check_passed": draft.policy_check_passed,
    }
    masked = mask_profile_draft_if_locked(raw_payload, draft.access_level)
    is_locked = bool(masked["is_locked"])

    return ProfileDraftOut(
        id=draft.id,
        access_level=draft.access_level,
        is_locked=is_locked,
        audit_score=draft.audit_score,
        audit_findings=draft.audit_findings,
        unfair_advantage=_build_unfair_advantage(profile),
        niche_title=draft.niche_title,
        recommended_price=float(draft.recommended_price),
        pricing_ladder=pricing_ladder,
        headline=masked["headline"],
        bio_sections=masked["bio_sections"],
        video_script=masked["video_script"],
        video_checklist=PREPLY_VIDEO_CHECKLIST,
        availability_heatmap=None if is_locked else benchmark["peak_utc_hours"],
        locked_sections=masked.get("locked_sections", []),
        policy_check_passed=draft.policy_check_passed,
        policy_warnings=draft.policy_warnings,
        model_used=model_used,
        quota_remaining=quota_remaining,
    )


async def generate_profile_draft(
    db: AsyncSession,
    redis_client: aioredis.Redis,
    user: User,
    payload: ProfileGenerateRequest,
) -> ProfileDraftOut:
    result = await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))
    profile = result.scalar_one_or_none()
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please complete tutor onboarding before generating a profile.",
        )

    reservation = await reserve_module_quota(
        db=db,
        redis_client=redis_client,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_1_profile",
        amount=1,
    )

    is_paid = await _has_paid_mod1_access(db, user.id)
    access_level = "full_unlocked" if is_paid else "preview_locked"

    benchmark = lookup_benchmark(profile.target_language, profile.is_native_speaker)
    pricing_ladder = build_pricing_ladder(benchmark, current_reviews=profile.preply_review_count)
    recommended_price = float(pricing_ladder["recommended_entry_usd"])
    audit_score, audit_findings = _compute_initial_audit(
        profile, payload.existing_headline, payload.existing_bio
    )
    niches = benchmark["winning_patterns"]["niches"]
    niche_title = payload.preferred_niche or niches[0]

    router = ArvanCloudRouter()
    system_prompt = (
        "You are an expert Preply Tutor Profile Strategist. Return strict JSON with keys: "
        "headline (string <= 160 chars), bio_sections ({intro, experience, motivation, cta}), "
        "and video_script (string, 50-75s horizontal intro). NEVER include emails, phone numbers, URLs, or social handles."
    )
    user_prompt = (
        f"Target language: {profile.target_language}, Native: {profile.native_language}, "
        f"Is native speaker: {profile.is_native_speaker}, Region: {profile.region_country}, "
        f"Niche: {niche_title}, Experience: {profile.experience_summary or 'New motivated tutor'}."
    )

    llm_res = await router.complete_chat(
        db=db,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_1_profile",
        task=ModelTask.STRATEGY,
        model_tier=reservation.model_tier,
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        max_tokens=900,
    )

    generated: dict[str, Any]
    if llm_res.is_mock:
        generated = _compose_structured_fallback(profile, niche_title, recommended_price)
    else:
        try:
            parsed = json.loads(llm_res.content)
            if "headline" in parsed and "bio_sections" in parsed and "video_script" in parsed:
                generated = parsed
            else:
                generated = _compose_structured_fallback(profile, niche_title, recommended_price)
        except json.JSONDecodeError:
            generated = _compose_structured_fallback(profile, niche_title, recommended_price)

    # Run deterministic Policy Guardrail across EVERY generated field
    combined_text = "\n".join(
        [
            generated["headline"],
            *generated["bio_sections"].values(),
            generated["video_script"],
        ]
    )
    policy_res = check_text_policy(combined_text, agent_code="preply_tutor")
    warnings = [f"{v.rule_code}: {v.description}" for v in policy_res.violations]
    if not policy_res.passed:
        generated["headline"] = check_text_policy(generated["headline"]).sanitized_text
        generated["bio_sections"] = {
            k: check_text_policy(v).sanitized_text for k, v in generated["bio_sections"].items()
        }
        generated["video_script"] = check_text_policy(generated["video_script"]).sanitized_text

    draft = ProfileDraft(
        tutor_profile_id=profile.id,
        model_tier=reservation.model_tier,
        access_level=access_level,
        audit_score=audit_score,
        audit_findings=audit_findings,
        niche_title=niche_title,
        headline=generated["headline"][:180],
        bio_sections=generated["bio_sections"],
        video_script=generated["video_script"],
        recommended_price=Decimal(str(recommended_price)),
        policy_check_passed=policy_res.passed,
        policy_warnings=warnings,
    )
    db.add(draft)
    await db.flush()

    return _serialize_draft_out(
        draft=draft,
        profile=profile,
        benchmark=benchmark,
        model_used=llm_res.model_id,
        quota_remaining=reservation.remaining_after,
    )


async def get_latest_profile_draft(db: AsyncSession, user: User) -> ProfileDraftOut | None:
    prof_res = await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))
    profile = prof_res.scalar_one_or_none()
    if profile is None:
        return None

    draft_res = await db.execute(
        select(ProfileDraft)
        .where(ProfileDraft.tutor_profile_id == profile.id)
        .order_by(ProfileDraft.created_at.desc())
        .limit(1)
    )
    draft = draft_res.scalar_one_or_none()
    if draft is None:
        return None

    benchmark = lookup_benchmark(profile.target_language, profile.is_native_speaker)
    return _serialize_draft_out(
        draft=draft,
        profile=profile,
        benchmark=benchmark,
        model_used=draft.model_tier,
    )
