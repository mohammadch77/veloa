import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.preply.market_scanner import scan_preply_live_market
from app.agents.preply.profile_service import (
    generate_profile_draft,
    get_latest_profile_draft,
    refine_profile_section,
    upsert_tutor_onboarding,
)
from app.core.config import get_settings
from app.core.database import get_db
from app.core.redis_client import get_redis
from app.core.security import get_current_user
from app.models.entities import ModuleEntitlement, ProfileDraft, Subscription, TutorProfile, User
from app.schemas.preply_module1 import (
    LiveMarketSnapshotOut,
    MarketScanRequest,
    ProfileDraftOut,
    ProfileGenerateRequest,
    ProfileSectionRefineOut,
    ProfileSectionRefineRequest,
    TutorOnboardingRequest,
    TutorOnboardingResponse,
)

router = APIRouter(prefix="/agents/preply", tags=["Preply Agent — Module 1"])


@router.post("/onboarding", response_model=TutorOnboardingResponse)
async def save_onboarding(
    payload: TutorOnboardingRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> TutorOnboardingResponse:
    profile = await upsert_tutor_onboarding(db, current_user, payload)
    await db.commit()
    return TutorOnboardingResponse(
        tutor_profile_id=profile.id,
        agent_code=profile.agent_code,
        target_language=profile.target_language,
        native_language=profile.native_language,
        region_country=profile.region_country,
        timezone=profile.timezone,
        is_native_speaker=profile.is_native_speaker,
        preply_review_count=profile.preply_review_count,
    )


@router.get("/onboarding", response_model=TutorOnboardingResponse | None)
async def fetch_onboarding(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> TutorOnboardingResponse | None:
    result = await db.execute(select(TutorProfile).where(TutorProfile.user_id == current_user.id))
    profile = result.scalar_one_or_none()
    if profile is None:
        return None
    return TutorOnboardingResponse(
        tutor_profile_id=profile.id,
        agent_code=profile.agent_code,
        target_language=profile.target_language,
        native_language=profile.native_language,
        region_country=profile.region_country,
        timezone=profile.timezone,
        is_native_speaker=profile.is_native_speaker,
        preply_review_count=profile.preply_review_count,
    )


@router.post("/market-scan", response_model=LiveMarketSnapshotOut)
async def live_market_scan(
    payload: MarketScanRequest,
    current_user: User = Depends(get_current_user),
) -> LiveMarketSnapshotOut:
    """Polite live read-only scan of Preply's public tutor directory for the tutor's language."""
    _ = current_user
    data = await scan_preply_live_market(
        target_language=payload.target_language,
        is_native_speaker=payload.is_native_speaker,
        native_language=payload.native_language,
        preply_profile_url=payload.preply_profile_url,
    )
    return LiveMarketSnapshotOut(**data)


@router.post("/profile/generate", response_model=ProfileDraftOut)
async def generate_profile(
    payload: ProfileGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> ProfileDraftOut:
    draft_out = await generate_profile_draft(db, redis_client, current_user, payload)
    await db.commit()
    return draft_out


@router.post("/profile/{draft_id}/refine", response_model=ProfileSectionRefineOut)
async def refine_section(
    draft_id: str,
    payload: ProfileSectionRefineRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ProfileSectionRefineOut:
    """Interactive per-section AI prompt refinement with multi-turn chat history."""
    out = await refine_profile_section(db, current_user, draft_id, payload)
    await db.commit()
    return out


@router.get("/profile/latest", response_model=ProfileDraftOut | None)
async def latest_profile(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ProfileDraftOut | None:
    return await get_latest_profile_draft(db, current_user)


@router.post("/profile/dev-unlock", response_model=ProfileDraftOut)
async def dev_unlock_module1(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ProfileDraftOut:
    """Development-only helper to simulate purchasing the One-Time Launch Pass."""
    settings = get_settings()
    if settings.APP_ENV != "development":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Disabled outside development environment")

    sub = Subscription(
        user_id=current_user.id,
        agent_code="preply_tutor",
        plan_mode="one_time_launch",
        model_tier="strong",
        status="active",
        expires_at=None,
    )
    db.add(sub)
    await db.flush()
    db.add(
        ModuleEntitlement(
            user_id=current_user.id,
            subscription_id=sub.id,
            agent_code="preply_tutor",
            module_code="mod_1_profile",
            billing_cycle="one_time",
            audio_engine="none",
            is_enabled=True,
            quota_unit="runs",
            quota_total=3,
            quota_remaining=3,
            resets_at=None,
        )
    )

    prof_res = await db.execute(select(TutorProfile).where(TutorProfile.user_id == current_user.id))
    profile = prof_res.scalar_one_or_none()
    if profile:
        drafts = (
            await db.execute(select(ProfileDraft).where(ProfileDraft.tutor_profile_id == profile.id))
        ).scalars().all()
        for d in drafts:
            d.access_level = "full_unlocked"

    await db.commit()
    latest = await get_latest_profile_draft(db, current_user)
    if latest is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No profile draft found to unlock")
    return latest
