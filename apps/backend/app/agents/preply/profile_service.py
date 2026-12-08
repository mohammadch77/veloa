from decimal import Decimal
import json
import logging
import re
from typing import Any

import redis.asyncio as aioredis
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.preply.benchmarks import build_pricing_ladder, lookup_benchmark
from app.agents.preply.market_scanner import scan_preply_live_market
from app.models.entities import ModuleEntitlement, ProfileDraft, Subscription, TutorProfile, User
from app.schemas.preply_module1 import (
    LiveMarketSnapshotOut,
    ProfileDraftOut,
    ProfileGenerateRequest,
    ProfileSectionRefineOut,
    ProfileSectionRefineRequest,
    TutorOnboardingRequest,
)
from app.services.arvan_router import ArvanCloudRouter, ModelTask
from app.services.policy_guardrail import check_text_policy
from app.services.quota_service import mask_profile_draft_if_locked, reserve_module_quota

logger = logging.getLogger(__name__)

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

TONE_LABELS: dict[str, str] = {
    "warm_friendly": "Warm, encouraging, approachable, and student-centered",
    "structured_academic": "Structured, methodical, academic, and exam/goal-focused",
    "executive_business": "Polished, executive, concise, tailored to professionals and managers",
    "energetic_fun": "High-energy, conversational, engaging, and confidence-boosting",
}

SECTION_LABELS_FA: dict[str, str] = {
    "headline": "عنوان اصلی (Headline)",
    "intro": "بخش ۱ — معرفی و هوک اولیه (Introduce yourself)",
    "experience": "بخش ۲ — تجربه و متد تدریس (Teaching experience)",
    "motivation": "بخش ۳ — انگیزه و دستاورد شاگرد (Motivate potential students)",
    "cta": "بخش ۴ — دعوت به رزرو جلسه آزمایشی (Call to Action)",
    "video_script": "اسکریپت ویدیوی معرفی ۶۰ ثانیه‌ای",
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


def _extract_json_object(raw: str) -> dict[str, Any] | None:
    """Robustly parse LLM JSON even when wrapped in ```json fences or extra prose."""
    if not raw:
        return None
    text = raw.strip()
    # Strip markdown code fences if present
    fence_match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.S | re.I)
    if fence_match:
        text = fence_match.group(1).strip()
    else:
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            text = text[start : end + 1]
    try:
        parsed = json.loads(text)
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        return None


def _get_interview_data(profile: TutorProfile) -> dict[str, Any]:
    metrics = profile.super_tutor_metrics or {}
    data = metrics.get("interview_profile")
    return data if isinstance(data, dict) else {}


def _get_cached_live_market(profile: TutorProfile) -> dict[str, Any] | None:
    metrics = profile.super_tutor_metrics or {}
    data = metrics.get("last_live_market")
    return data if isinstance(data, dict) else None


def _compute_initial_audit(
    profile: TutorProfile,
    existing_headline: str | None,
    existing_bio: str | None,
    live_market: dict[str, Any] | None = None,
) -> tuple[int, list[str]]:
    score = 30
    findings: list[str] = []
    interview = _get_interview_data(profile)

    if not existing_headline or len(existing_headline.strip()) < 25:
        findings.append("عنوان فعلی (Headline) بیش از حد کلی یا خالی است؛ شاگرد در صفحه جستجوی Preply دلیل مشخصی برای کلیک نمی‌بیند.")
    else:
        score += 12

    if not existing_bio or len(existing_bio.strip()) < 180:
        findings.append("ساختار ۴ بخشی استاندارد Preply (معرفی، تجربه و متد، انگیزه شاگرد، CTA) کامل پوشش داده نشده است.")
    else:
        score += 12

    if profile.preply_review_count == 0:
        weekly = int(interview.get("weekly_hours_available") or 15)
        if weekly < 20:
            findings.append(f"با ۰ ریویو و فقط {weekly} ساعت باز هفتگی، الگوریتم New Tutor Boost را کامل نمی‌گیرید؛ برای ۱۴ روز اول حداقل ۲۰ ساعت تقویم باز پیشنهاد می‌شود.")
        else:
            findings.append(f"عالی! باز گذاشتن {weekly} ساعت در هفته همراه با نردبان قیمت ورودی به شما کمک می‌کند در ۱۴ روز اول از New Tutor Boost بیشترین رزرو را بگیرید.")
            score += 6
    else:
        score += 15

    if not profile.is_native_speaker:
        findings.append("به‌عنوان مدرس غیربومی، استفاده از فیلتر زبان واسط (Also Speaks) و نیچ تخصصی (آزمون/مهاجرت/مکالمه هدفمند) مزیت رقابتی حیاتی شماست.")
    else:
        score += 10

    if live_market and live_market.get("source") == "live_preply":
        findings.append(
            f"بررسی زنده Preply: میانه قیمت صفحه اول ${live_market.get('price_median_usd')} است و {live_market.get('super_tutor_share_pct')}٪ رقبای برتر نشان Super Tutor دارند."
        )

    if existing_bio and not check_text_policy(existing_bio).passed:
        findings.append("هشدار فوری قوانین Preply: متن فعلی شامل اطلاعات تماس یا لینک ممنوعه است و خطر ریجکت/مخفی شدن دارد.")
        score = max(15, score - 20)

    return min(score, 88), findings


def _build_unfair_advantage(profile: TutorProfile, interview: dict[str, Any]) -> str:
    target = _lang_name(profile.target_language)
    native = _lang_name(profile.native_language)
    specs = interview.get("specialties") or []
    spec_str = "، ".join(specs[:3]) if specs else "مکالمه ساختارمند و برنامه ۴ هفته‌ای"
    if not profile.is_native_speaker:
        return (
            f"مزیت رقابتی شما: ترکیب تدریس {target} با تمرکز بر «{spec_str}» + توضیح مفاهیم سخت به زبان واسط {native} "
            f"(Also Speaks) و پوشش ساعات پیک تایم‌زون {profile.timezone}."
        )
    return (
        f"تدریس بومی (Native) {target} با تمرکز تخصصی بر «{spec_str}» و برنامه شفاف در تایم‌زون {profile.timezone}."
    )


async def upsert_tutor_onboarding(
    db: AsyncSession,
    user: User,
    payload: TutorOnboardingRequest,
) -> TutorProfile:
    result = await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))
    profile = result.scalar_one_or_none()
    spoken = [item.model_dump() for item in payload.spoken_languages]

    interview_payload = {
        "target_audience": payload.target_audience,
        "target_levels": payload.target_levels,
        "specialties": payload.specialties,
        "teaching_methodology": payload.teaching_methodology.strip(),
        "unique_story_hook": payload.unique_story_hook.strip(),
        "tone_preference": payload.tone_preference,
        "weekly_hours_available": payload.weekly_hours_available,
        "preply_profile_url": (payload.preply_profile_url or "").strip() or None,
        "existing_headline": (payload.existing_headline or "").strip() or None,
        "existing_bio": (payload.existing_bio or "").strip() or None,
    }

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
            super_tutor_metrics={"interview_profile": interview_payload},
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
        merged_metrics = dict(profile.super_tutor_metrics or {})
        merged_metrics["interview_profile"] = interview_payload
        profile.super_tutor_metrics = merged_metrics

    await db.flush()
    return profile


async def _has_paid_mod1_access(db: AsyncSession, user_id: str) -> bool:
    user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
    if user is not None and int(user.token_balance or 0) > 0:
        return True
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
    interview: dict[str, Any],
) -> dict[str, Any]:
    target = _lang_name(profile.target_language)
    native = _lang_name(profile.native_language)
    specs = ", ".join(interview.get("specialties") or []) or niche_title
    levels = ", ".join(interview.get("target_levels") or []) or "A1 to C1"
    method = interview.get("teaching_methodology") or "personalized speaking practice with structured weekly milestones"
    story = interview.get("unique_story_hook") or f"helping learners from diverse backgrounds overcome speaking anxiety in {target}"
    certs = ", ".join(profile.certifications or [])
    cert_line = f" I hold {certs}." if certs else ""

    bridge_clause = (
        f" and explain complex grammar clearly in {native} whenever needed"
        if not profile.is_native_speaker
        else " with natural idioms and real-world pronunciation coaching"
    )
    exp_line = (
        profile.experience_summary.strip()
        if profile.experience_summary and profile.experience_summary.strip()
        else f"structured 1-on-1 coaching focused on measurable speaking progress in {target}"
    )

    headline = f"{target} Coach for {specs[:60]} | {levels[:28]} Structured Progress"[:160]
    bio_sections = {
        "intro": (
            f"Hi! I help motivated learners ({levels}) achieve real fluency in {target} with a focus on {specs}. "
            f"What drives my teaching is {story}. Based in {profile.region_country}, I tailor every lesson to your exact goal{bridge_clause}."
        ),
        "experience": (
            f"My teaching background centers on {exp_line}.{cert_line} "
            f"In class, my methodology relies on {method}, ensuring you spend the majority of each session actively speaking and receiving clear, supportive corrections."
        ),
        "motivation": (
            f"Instead of generic textbook drills, after every lesson you receive a focused vocabulary recap, "
            f"targeted grammar upgrades, and a practical 4-week roadmap built specifically for {specs}."
        ),
        "cta": (
            f"Book a 25-minute trial lesson with me today! Tell me your current {target} level and target deadline, "
            f"and let's map out your step-by-step study plan together."
        ),
    }
    video_script = (
        f"[00:00–00:12 | Smile, eye-level camera]\n"
        f"Hello! If you want to master {target} for {specs} with clear structure and real confidence, welcome to my profile.\n\n"
        f"[00:12–00:40 | Your story & method]\n"
        f"My specialty is working with {levels} learners using {method}. {story.capitalize()}.{bridge_clause}, so every minute of class moves you forward.\n\n"
        f"[00:40–00:58 | Clear CTA]\n"
        f"Book a trial lesson with me today, share your goal, and let's build your personalized 4-week roadmap. See you in class!"
    )
    return {
        "niche_title": niche_title,
        "headline": headline,
        "bio_sections": bio_sections,
        "video_script": video_script,
    }


def _build_fused_benchmark(benchmark: dict[str, Any], live_market: dict[str, Any] | None) -> dict[str, Any]:
    if not live_market or live_market.get("source") != "live_preply":
        return benchmark
    fused = dict(benchmark)
    entry = float(live_market.get("suggested_entry_usd") or benchmark["entry_price_p25"])
    median = float(live_market.get("price_median_usd") or benchmark["median_price_p50"])
    top = float(live_market.get("price_max_usd") or benchmark["top_price_p90"])
    fused["entry_price_p25"] = round(entry, 1)
    fused["median_price_p50"] = round(max(entry + 4.0, median * 0.72), 1)
    fused["top_price_p90"] = round(max(fused["median_price_p50"] + 6.0, min(top, median * 1.15)), 1)
    return fused


def _serialize_draft_out(
    draft: ProfileDraft,
    profile: TutorProfile,
    benchmark: dict[str, Any],
    model_used: str,
    quota_remaining: int | None = None,
    live_market: dict[str, Any] | None = None,
    custom_unfair_advantage: str | None = None,
) -> ProfileDraftOut:
    fused_benchmark = _build_fused_benchmark(benchmark, live_market)
    pricing_ladder = build_pricing_ladder(fused_benchmark, current_reviews=profile.preply_review_count)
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
    interview = _get_interview_data(profile)

    live_market_out = LiveMarketSnapshotOut(**live_market) if live_market else None

    return ProfileDraftOut(
        id=draft.id,
        access_level=draft.access_level,
        is_locked=is_locked,
        audit_score=draft.audit_score,
        audit_findings=draft.audit_findings,
        unfair_advantage=custom_unfair_advantage or _build_unfair_advantage(profile, interview),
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
        live_market=live_market_out,
    )


async def _call_llm_with_resilience(
    *,
    router: ArvanCloudRouter,
    db: AsyncSession,
    user_id: str,
    module_code: str,
    task: ModelTask,
    model_tier: str,
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.55,
    max_tokens: int = 2200,
):
    try:
        return await router.complete_chat(
            db=db,
            user_id=user_id,
            agent_code="preply_tutor",
            module_code=module_code,
            task=task,
            model_tier=model_tier,
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            temperature=temperature,
            max_tokens=max_tokens,
        )
    except HTTPException:
        raise
    except Exception as exc:
        logger.warning("Primary ArvanCloud model (%s/%s) failed: %s — retrying fallback tier", model_tier, task, exc)
        fallback_tier = "economic" if model_tier == "strong" else "strong"
        return await router.complete_chat(
            db=db,
            user_id=user_id,
            agent_code="preply_tutor",
            module_code=module_code,
            task=ModelTask.FAST_CHAT,
            model_tier=fallback_tier,
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            temperature=temperature,
            max_tokens=max_tokens,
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
            detail="لطفاً ابتدا فرم اطلاعات و مصاحبه مدرس را تکمیل کنید.",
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

    interview = _get_interview_data(profile)
    profile_url = payload.preply_profile_url or interview.get("preply_profile_url")

    live_market: dict[str, Any] | None = None
    if payload.run_live_market_scan:
        live_market = await scan_preply_live_market(
            target_language=profile.target_language,
            is_native_speaker=profile.is_native_speaker,
            native_language=profile.native_language,
            preply_profile_url=profile_url,
        )
        merged_metrics = dict(profile.super_tutor_metrics or {})
        merged_metrics["last_live_market"] = live_market
        profile.super_tutor_metrics = merged_metrics
        await db.flush()

    benchmark = lookup_benchmark(profile.target_language, profile.is_native_speaker)
    fused_benchmark = _build_fused_benchmark(benchmark, live_market)
    pricing_ladder = build_pricing_ladder(fused_benchmark, current_reviews=profile.preply_review_count)
    recommended_price = float(pricing_ladder["recommended_entry_usd"])

    audit_score, audit_findings = _compute_initial_audit(
        profile, payload.existing_headline, payload.existing_bio, live_market=live_market
    )
    niches = benchmark["winning_patterns"]["niches"]
    default_niche = payload.preferred_niche or (
        " & ".join(interview.get("specialties", [])[:2]) if interview.get("specialties") else niches[0]
    )

    # Build rich, deeply personalized strategist prompt with live Preply market intelligence
    target_name = _lang_name(profile.target_language)
    native_name = _lang_name(profile.native_language)
    tone_desc = TONE_LABELS.get(interview.get("tone_preference", "warm_friendly"), TONE_LABELS["warm_friendly"])
    spoken_str = ", ".join(
        f"{item.get('lang')} ({item.get('level', 'fluent')})"
        for item in (profile.spoken_languages or [])
    ) or native_name

    competitor_lines = "\n".join(
        f"  - ${c['price_usd']}/hr {'[Super Tutor]' if c.get('is_super_tutor') else ''}: \"{c['headline']}\""
        for c in (live_market.get("top_competitors", [])[:6] if live_market else [])
    ) or "  - Benchmark market data"

    existing_scan = (live_market or {}).get("existing_profile_scan") or {}

    system_prompt = (
        "You are a world-class Preply Tutor Positioning Strategist & Conversion Copywriter.\n"
        "Your job is to craft a deeply personalized, anti-generic, high-converting Preply profile that stands out "
        "immediately from the live page-1 competitors provided.\n\n"
        "STRICT RULES:\n"
        "1. NEVER write generic fluff like 'I am passionate about teaching' or boilerplate templates.\n"
        "2. Weave EVERY specific detail from the tutor's interview (certifications, target age/levels, specialties, "
        "methodology/books, personal story, spoken bridge languages) naturally into the copy.\n"
        "3. Write `headline`, `bio_sections` (intro, experience, motivation, cta), and `video_script` in natural, idiomatic "
        "English (or the target language with clear English if teaching a non-English language so international Preply students immediately understand).\n"
        "4. Write `unfair_advantage_fa` and `audit_findings_fa` in sharp, practical Persian (فارسی) tailored specifically to this tutor and the live Preply competitors.\n"
        "5. STRICT Preply ToS compliance: ZERO phone numbers, emails, URLs, WhatsApp/Telegram/Instagram handles, or external payment hints.\n"
        "6. Return ONLY a raw JSON object (no markdown fences, no commentary) with exact keys:\n"
        "{\n"
        '  "niche_title": "Specific memorable niche title (4-8 words)",\n'
        '  "unfair_advantage_fa": "2-3 sentences in Persian analyzing their unique edge vs live competitors",\n'
        '  "audit_findings_fa": ["4-5 specific actionable Persian insights referencing their profile & live market"],\n'
        '  "headline": "Scroll-stopping Preply headline <= 155 chars",\n'
        '  "bio_sections": {\n'
        '    "intro": "Rich 80-120 word personal hook & who you help",\n'
        '    "experience": "Rich 90-140 word specific credentials, books/tools, and exact lesson methodology",\n'
        '    "motivation": "Rich 80-120 word concrete outcomes, 4-week milestone structure, and student transformation",\n'
        '    "cta": "Warm, specific 45-70 word invitation to book a 25-min trial lesson"\n'
        "  },\n"
        '  "video_script": "Engaging 55-70 second spoken script with [00:00-00:12], [00:12-00:42], [00:42-00:60] timestamps and camera cues"\n'
        "}"
    )

    user_prompt = (
        f"=== TUTOR DEEP INTERVIEW ===\n"
        f"- Tutor Name: {user.full_name}\n"
        f"- Target Language Taught: {target_name} ({profile.target_language})\n"
        f"- Native Language: {native_name} | Is Native Speaker of Target: {profile.is_native_speaker}\n"
        f"- Also Speaks: {spoken_str}\n"
        f"- Country & Timezone: {profile.region_country} ({profile.timezone})\n"
        f"- Current Preply Reviews: {profile.preply_review_count} | Current Rate: {profile.current_hourly_usd or 'New Tutor'}\n"
        f"- Weekly Available Hours: {interview.get('weekly_hours_available', 15)} hrs/week\n"
        f"- Target Student Audience: {', '.join(interview.get('target_audience') or ['Adults'])}\n"
        f"- Target Proficiency Levels: {', '.join(interview.get('target_levels') or ['A1-B2'])}\n"
        f"- Specialties / Exams: {', '.join(interview.get('specialties') or [default_niche])}\n"
        f"- Certifications & Degrees: {', '.join(profile.certifications or ['Not specified'])}\n"
        f"- Experience Summary: {profile.experience_summary or 'Not specified'}\n"
        f"- Teaching Methodology & Materials: {interview.get('teaching_methodology') or 'Structured communicative practice'}\n"
        f"- Unique Personal Story / Hook: {interview.get('unique_story_hook') or 'Not specified'}\n"
        f"- Preferred Tone: {tone_desc}\n"
        f"- Existing Headline (if any): {payload.existing_headline or 'None'}\n"
        f"- Existing Bio (if any): {payload.existing_bio or 'None'}\n"
        f"- Existing Preply Public Profile Scan: {json.dumps(existing_scan, ensure_ascii=False)}\n\n"
        f"=== LIVE PREPLY.COM MARKET DATA ({(live_market or {}).get('source', 'benchmark')}) ===\n"
        f"- Checked URL: {(live_market or {}).get('checked_url', '')}\n"
        f"- Live Price Range: min=${(live_market or {}).get('price_min_usd')} | median=${(live_market or {}).get('price_median_usd')} | max=${(live_market or {}).get('price_max_usd')}\n"
        f"- Recommended Entry Rate: ${recommended_price}/hr | Super Tutor Share on Page 1: {(live_market or {}).get('super_tutor_share_pct', 70)}%\n"
        f"- Live Page-1 Competitor Headlines to Differentiate From:\n{competitor_lines}\n"
    )

    router = ArvanCloudRouter()
    llm_res = await _call_llm_with_resilience(
        router=router,
        db=db,
        user_id=user.id,
        module_code="mod_1_profile",
        task=ModelTask.STRATEGY,
        model_tier=reservation.model_tier,
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        temperature=0.55,
        max_tokens=2200,
    )

    generated: dict[str, Any]
    custom_unfair: str | None = None
    if llm_res.is_mock:
        generated = _compose_structured_fallback(profile, default_niche, recommended_price, interview)
    else:
        parsed = _extract_json_object(llm_res.content)
        if (
            parsed
            and isinstance(parsed.get("headline"), str)
            and isinstance(parsed.get("bio_sections"), dict)
            and isinstance(parsed.get("video_script"), str)
        ):
            generated = parsed
            if isinstance(parsed.get("unfair_advantage_fa"), str) and parsed["unfair_advantage_fa"].strip():
                custom_unfair = parsed["unfair_advantage_fa"].strip()
            if isinstance(parsed.get("audit_findings_fa"), list) and parsed["audit_findings_fa"]:
                audit_findings = [str(x).strip() for x in parsed["audit_findings_fa"] if str(x).strip()][:6]
        else:
            logger.warning("LLM JSON parse failed for profile draft; raw preview: %s", llm_res.content[:300])
            generated = _compose_structured_fallback(profile, default_niche, recommended_price, interview)

    # Ensure all 4 bio sections exist
    bio = generated.get("bio_sections") or {}
    clean_bio = {
        "intro": str(bio.get("intro") or "").strip(),
        "experience": str(bio.get("experience") or "").strip(),
        "motivation": str(bio.get("motivation") or "").strip(),
        "cta": str(bio.get("cta") or "").strip(),
    }
    clean_headline = str(generated.get("headline") or "").strip()[:180]
    clean_video = str(generated.get("video_script") or "").strip()
    niche_title = str(generated.get("niche_title") or default_niche).strip()[:145]

    # Policy Guardrail across EVERY generated field
    combined_text = "\n".join([clean_headline, *clean_bio.values(), clean_video])
    policy_res = check_text_policy(combined_text, agent_code="preply_tutor")
    warnings = [f"{v.rule_code}: {v.description}" for v in policy_res.violations]
    if not policy_res.passed:
        clean_headline = check_text_policy(clean_headline).sanitized_text
        clean_bio = {k: check_text_policy(v).sanitized_text for k, v in clean_bio.items()}
        clean_video = check_text_policy(clean_video).sanitized_text

    draft = ProfileDraft(
        tutor_profile_id=profile.id,
        model_tier=reservation.model_tier,
        access_level=access_level,
        audit_score=audit_score,
        audit_findings=audit_findings,
        niche_title=niche_title,
        headline=clean_headline,
        bio_sections=clean_bio,
        video_script=clean_video,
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
        live_market=live_market,
        custom_unfair_advantage=custom_unfair,
    )


async def refine_profile_section(
    db: AsyncSession,
    user: User,
    draft_id: str,
    payload: ProfileSectionRefineRequest,
) -> ProfileSectionRefineOut:
    """Interactive per-section AI refinement with conversation history & live DB persistence."""
    prof_res = await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))
    profile = prof_res.scalar_one_or_none()
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="پروفایل مدرس یافت نشد.")

    draft_res = await db.execute(
        select(ProfileDraft).where(
            ProfileDraft.id == draft_id,
            ProfileDraft.tutor_profile_id == profile.id,
        )
    )
    draft = draft_res.scalar_one_or_none()
    if draft is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="پیش‌نویس پروفایل یافت نشد.")

    if draft.access_level != "full_unlocked" and payload.section != "headline":
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="برای ویرایش هوشمند این بخش ابتدا ماژول ۱ را آنلاک کنید.",
        )

    section = payload.section
    if section == "headline":
        current_text = draft.headline
    elif section == "video_script":
        current_text = draft.video_script
    else:
        current_text = str((draft.bio_sections or {}).get(section) or "")

    interview = _get_interview_data(profile)
    live_market = _get_cached_live_market(profile)
    target_name = _lang_name(profile.target_language)

    history_str = "\n".join(
        f"{'Tutor' if t.role == 'user' else 'AI Coach'}: {t.content}"
        for t in payload.history[-6:]
    )

    system_prompt = (
        "You are an expert Preply Profile Coach refining ONE specific section of a tutor's profile based on their live feedback.\n"
        "STRICT RULES:\n"
        "1. Apply the tutor's instruction precisely while preserving authenticity, conversion power, and Preply ToS compliance "
        "(ZERO phone numbers, emails, URLs, or social handles).\n"
        "2. Keep `headline` under 155 characters if editing headline.\n"
        "3. Return ONLY raw JSON (no markdown fences) with exact keys:\n"
        '{"updated_text": "The newly rewritten section text ready to paste on Preply", '
        '"assistant_reply_fa": "2-3 short, friendly Persian sentences explaining exactly what you improved and asking if they want any further tweak."}'
    )

    user_prompt = (
        f"Tutor: {user.full_name} | Teaches: {target_name} | Region: {profile.region_country}\n"
        f"Specialties: {', '.join(interview.get('specialties') or [])} | Certifications: {', '.join(profile.certifications or [])}\n"
        f"Methodology: {interview.get('teaching_methodology') or 'N/A'}\n"
        f"Unique Story: {interview.get('unique_story_hook') or 'N/A'}\n"
        f"Live Preply Median Price: ${(live_market or {}).get('price_median_usd', 'N/A')}\n\n"
        f"Section being refined: {SECTION_LABELS_FA.get(section, section)} ({section})\n"
        f"Current text:\n\"\"\"\n{current_text}\n\"\"\"\n\n"
        f"Previous chat on this section:\n{history_str or 'None'}\n\n"
        f"Tutor's new instruction:\n{payload.instruction}\n"
    )

    router = ArvanCloudRouter()
    llm_res = await _call_llm_with_resilience(
        router=router,
        db=db,
        user_id=user.id,
        module_code="mod_1_profile",
        task=ModelTask.STRATEGY,
        model_tier=(user.preferred_model_tier or "economic"),
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        temperature=0.55,
        max_tokens=1100,
    )

    if llm_res.is_mock:
        updated_text = f"{current_text}\n\n[Refined per instruction: {payload.instruction}]"
        reply_fa = "تغییر درخواستی شما در حالت شبیه‌ساز اعمال شد. برای بازنویسی واقعی، کلید آروان‌کلاد را در پنل ادمین ذخیره کنید."
    else:
        parsed = _extract_json_object(llm_res.content)
        if parsed and isinstance(parsed.get("updated_text"), str) and parsed["updated_text"].strip():
            updated_text = parsed["updated_text"].strip()
            reply_fa = str(
                parsed.get("assistant_reply_fa")
                or "این بخش دقیقاً بر اساس درخواست شما بازنویسی و بهینه‌سازی شد. اگر جزئیات بیشتری می‌خواهید اضافه کنم بگویید!"
            ).strip()
        else:
            updated_text = llm_res.content.strip()
            reply_fa = "این بخش بر اساس درخواست شما بازنویسی شد."

    # Guardrail check
    policy_res = check_text_policy(updated_text, agent_code="preply_tutor")
    warnings = [f"{v.rule_code}: {v.description}" for v in policy_res.violations]
    if not policy_res.passed:
        updated_text = policy_res.sanitized_text

    # Persist directly to PostgreSQL
    if section == "headline":
        draft.headline = updated_text[:180]
    elif section == "video_script":
        draft.video_script = updated_text
    else:
        new_bio = dict(draft.bio_sections or {})
        new_bio[section] = updated_text
        draft.bio_sections = new_bio

    draft.policy_check_passed = draft.policy_check_passed and policy_res.passed
    if warnings:
        draft.policy_warnings = list(dict.fromkeys([*(draft.policy_warnings or []), *warnings]))

    await db.flush()

    return ProfileSectionRefineOut(
        draft_id=draft.id,
        section=section,
        updated_text=updated_text,
        assistant_reply_fa=reply_fa,
        policy_check_passed=policy_res.passed,
        policy_warnings=warnings,
        model_used=llm_res.model_id,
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
    live_market = _get_cached_live_market(profile)
    return _serialize_draft_out(
        draft=draft,
        profile=profile,
        benchmark=benchmark,
        model_used=draft.model_tier,
        live_market=live_market,
    )
