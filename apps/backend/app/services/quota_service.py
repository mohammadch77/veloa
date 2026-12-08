from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any

import redis.asyncio as aioredis
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.entities import ModuleEntitlement, Subscription, User, UserChannel


@dataclass(frozen=True)
class QuotaReservation:
    entitlement_id: str
    agent_code: str
    module_code: str
    model_tier: str
    audio_engine: str
    remaining_after: int


def _quota_redis_key(user_id: str, agent_code: str, module_code: str, entitlement_id: str) -> str:
    return f"veloa:quota:{user_id}:{agent_code}:{module_code}:{entitlement_id}"


async def provision_free_forever_hook(
    db: AsyncSession,
    user: User,
    agent_code: str = "preply_tutor",
) -> Subscription:
    """
    Provisions the Free Forever Hook upon signup:
      - mod_1_profile: 1 preview (score + headline + intro only; rest server-masked)
      - mod_2_chat: 8 monthly messages (plus always-free Telegram alerts)
      - mod_3_crm: 1 monthly Trial blueprint
      - mod_4_live_audio: disabled until 72h boost or audio pack
    """
    existing = await db.execute(
        select(Subscription).where(
            Subscription.user_id == user.id,
            Subscription.agent_code == agent_code,
            Subscription.plan_mode == "free_forever",
        )
    )
    found = existing.scalar_one_or_none()
    if found:
        return found

    settings = get_settings()
    now = datetime.now(timezone.utc)
    next_month = now + timedelta(days=30)

    sub = Subscription(
        user_id=user.id,
        agent_code=agent_code,
        plan_mode="free_forever",
        model_tier="economic",
        status="active",
        starts_at=now,
        expires_at=None,
    )
    db.add(sub)
    await db.flush()

    entitlements = [
        ModuleEntitlement(
            user_id=user.id,
            subscription_id=sub.id,
            agent_code=agent_code,
            module_code="mod_1_profile",
            billing_cycle="free_hook",
            audio_engine="none",
            is_enabled=True,
            quota_unit="previews",
            quota_total=1,
            quota_remaining=1,
            resets_at=None,
        ),
        ModuleEntitlement(
            user_id=user.id,
            subscription_id=sub.id,
            agent_code=agent_code,
            module_code="mod_2_chat",
            billing_cycle="free_hook",
            audio_engine="none",
            is_enabled=True,
            quota_unit="messages",
            quota_total=settings.FREE_HOOK_CHAT_QUOTA_MONTHLY,
            quota_remaining=settings.FREE_HOOK_CHAT_QUOTA_MONTHLY,
            resets_at=next_month,
        ),
        ModuleEntitlement(
            user_id=user.id,
            subscription_id=sub.id,
            agent_code=agent_code,
            module_code="mod_3_crm",
            billing_cycle="free_hook",
            audio_engine="none",
            is_enabled=True,
            quota_unit="runs",
            quota_total=settings.FREE_HOOK_TRIAL_BLUEPRINTS_MONTHLY,
            quota_remaining=settings.FREE_HOOK_TRIAL_BLUEPRINTS_MONTHLY,
            resets_at=next_month,
        ),
        ModuleEntitlement(
            user_id=user.id,
            subscription_id=sub.id,
            agent_code=agent_code,
            module_code="mod_4_live_audio",
            billing_cycle="free_hook",
            audio_engine="none",
            is_enabled=False,
            quota_unit="seconds",
            quota_total=0,
            quota_remaining=0,
            resets_at=None,
        ),
    ]
    db.add_all(entitlements)
    await db.flush()
    return sub


async def activate_72h_pro_boost(
    db: AsyncSession,
    user: User,
    agent_code: str = "preply_tutor",
    use_whisper_preview: bool = False,
) -> Subscription:
    """
    Activates the one-time 72h Pro Boost AFTER Telegram channel verification:
      - 1 full 24h post-trial study plan
      - 10 min free browser_web_speech OR 3 min whisper_1 preview
    Prevents multi-account abuse via user.trial_used_at + unique Telegram channel.
    """
    if user.trial_used_at is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="72-hour Pro Boost has already been claimed for this account.",
        )

    tg_check = await db.execute(
        select(UserChannel).where(
            UserChannel.user_id == user.id,
            UserChannel.channel_type == "telegram",
            UserChannel.is_verified.is_(True),
        )
    )
    if tg_check.scalar_one_or_none() is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Please verify and connect your Telegram account to activate the 72-hour Pro Boost.",
        )

    settings = get_settings()
    now = datetime.now(timezone.utc)
    expires = now + timedelta(hours=72)

    sub = Subscription(
        user_id=user.id,
        agent_code=agent_code,
        plan_mode="trial_72h_boost",
        model_tier="economic",
        status="active",
        starts_at=now,
        expires_at=expires,
    )
    db.add(sub)
    user.trial_used_at = now
    await db.flush()

    audio_engine = "whisper_1" if use_whisper_preview else "browser_web_speech"
    audio_secs = (
        settings.TRIAL_72H_WHISPER_SECONDS
        if use_whisper_preview
        else settings.TRIAL_72H_BROWSER_AUDIO_SECONDS
    )

    boost_entitlements = [
        ModuleEntitlement(
            user_id=user.id,
            subscription_id=sub.id,
            agent_code=agent_code,
            module_code="mod_3_crm",
            billing_cycle="trial_72h",
            audio_engine="none",
            is_enabled=True,
            quota_unit="runs",
            quota_total=settings.TRIAL_72H_STUDY_PLANS,
            quota_remaining=settings.TRIAL_72H_STUDY_PLANS,
            resets_at=expires,
        ),
        ModuleEntitlement(
            user_id=user.id,
            subscription_id=sub.id,
            agent_code=agent_code,
            module_code="mod_4_live_audio",
            billing_cycle="trial_72h",
            audio_engine=audio_engine,
            is_enabled=True,
            quota_unit="seconds",
            quota_total=audio_secs,
            quota_remaining=audio_secs,
            resets_at=expires,
        ),
    ]
    db.add_all(boost_entitlements)
    await db.flush()
    return sub


async def reserve_module_quota(
    db: AsyncSession,
    redis_client: aioredis.Redis,
    user_id: str,
    agent_code: str,
    module_code: str,
    amount: int = 1,
) -> QuotaReservation:
    """
    Unified Veloa Token Wallet Gate:
    Every user with positive `token_balance` can use all 4 modules and switch freely
    between Economic and Strong models. Exact Veloa Tokens are deducted per real
    ArvanCloud usage cost inside `ArvanCloudRouter` (50% guaranteed gross margin).
    """
    _ = redis_client
    if amount <= 0:
        raise ValueError("Quota reservation amount must be positive")

    user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="حساب کاربری یافت نشد.",
        )

    if int(user.token_balance or 0) <= 0:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=(
                "موجودی توکن ولوآ شما به پایان رسیده است. "
                "برای ادامه استفاده از ماژول‌ها، از بخش اشتراک و شارژ کیف‌پول، پلن ماهانه یا بسته توکن تهیه کنید."
            ),
        )

    tier = (user.preferred_model_tier or "economic").lower()
    if tier not in ("economic", "strong"):
        tier = "economic"

    return QuotaReservation(
        entitlement_id=f"wallet:{user.id}:{module_code}",
        agent_code=agent_code,
        module_code=module_code,
        model_tier=tier,
        audio_engine="whisper_1" if module_code == "mod_4_live_audio" else "none",
        remaining_after=int(user.token_balance),
    )


async def _legacy_reserve_module_quota_unused(
    db: AsyncSession,
    redis_client: aioredis.Redis,
    user_id: str,
    agent_code: str,
    module_code: str,
    amount: int = 1,
) -> QuotaReservation:
    if amount <= 0:
        raise ValueError("Quota reservation amount must be positive")

    now = datetime.now(timezone.utc)
    stmt = (
        select(ModuleEntitlement, Subscription)
        .join(Subscription, ModuleEntitlement.subscription_id == Subscription.id)
        .where(
            ModuleEntitlement.user_id == user_id,
            ModuleEntitlement.agent_code == agent_code,
            ModuleEntitlement.module_code == module_code,
            ModuleEntitlement.is_enabled.is_(True),
            Subscription.status == "active",
        )
    )
    rows = (await db.execute(stmt)).all()

    priority_order = {
        "dual_tier_all": 0,
        "modular_monthly": 0,
        "one_time_launch": 0,
        "audio_pack": 0,
        "trial_72h_boost": 1,
        "free_forever": 2,
    }

    active_candidates: list[tuple[ModuleEntitlement, Subscription]] = []
    for ent, sub in rows:
        exp = sub.expires_at
        if exp is not None:
            if exp.tzinfo is None:
                exp = exp.replace(tzinfo=timezone.utc)
            if exp <= now:
                continue
        active_candidates.append((ent, sub))

    active_candidates.sort(key=lambda pair: priority_order.get(pair[1].plan_mode, 99))

    for ent, sub in active_candidates:
        if ent.quota_remaining < amount:
            continue

        redis_key = _quota_redis_key(user_id, agent_code, module_code, ent.id)
        # Atomic initialization (only sets if missing) + atomic decrement
        await redis_client.set(redis_key, ent.quota_remaining, ex=60 * 60 * 24, nx=True)
        remaining_int = int(await redis_client.decrby(redis_key, amount))
        if remaining_int >= 0:
            ent.quota_remaining = remaining_int
            await db.flush()
            return QuotaReservation(
                entitlement_id=ent.id,
                agent_code=agent_code,
                module_code=module_code,
                model_tier=sub.model_tier,
                audio_engine=ent.audio_engine,
                remaining_after=remaining_int,
            )
        # Atomic rollback when quota would go below zero
        await redis_client.incrby(redis_key, amount)

    raise HTTPException(
        status_code=status.HTTP_402_PAYMENT_REQUIRED,
        detail=f"Insufficient quota or inactive module '{module_code}' for agent '{agent_code}'.",
    )


def mask_profile_draft_if_locked(draft_payload: dict[str, Any], access_level: str) -> dict[str, Any]:
    """
    Server-side preview masking for Free Hook users:
    Never sends locked sections (experience, motivation, cta, video_script) to the client.
    """
    if access_level == "full_unlocked":
        return {**draft_payload, "is_locked": False}

    bio = draft_payload.get("bio_sections", {})
    return {
        "id": draft_payload.get("id"),
        "access_level": "preview_locked",
        "is_locked": True,
        "audit_score": draft_payload.get("audit_score", 0),
        "audit_findings": draft_payload.get("audit_findings", []),
        "niche_title": draft_payload.get("niche_title", ""),
        "recommended_price": draft_payload.get("recommended_price"),
        "headline": draft_payload.get("headline", ""),
        "bio_sections": {
            "intro": bio.get("intro", ""),
            "experience": None,
            "motivation": None,
            "cta": None,
        },
        "video_script": None,
        "locked_sections": ["experience", "motivation", "cta", "video_script", "teleprompter", "availability_heatmap"],
        "policy_check_passed": draft_payload.get("policy_check_passed", False),
    }
