import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.preply.chat_and_crm_service import (
    create_student,
    evaluate_super_tutor_metrics,
    generate_post_trial_followup,
    generate_safe_chat_replies,
    generate_trial_blueprint,
    get_weekly_external_funnel,
    list_students,
    update_student,
)
from app.core.database import get_db
from app.core.redis_client import get_redis
from app.core.security import get_current_user
from app.models.entities import TutorProfile, User
from app.schemas.preply_module2_3 import (
    ChatDraftRequest,
    ChatDraftResponse,
    ExternalFunnelResponse,
    PostTrialFollowupOut,
    PostTrialFollowupRequest,
    StudentCreateRequest,
    StudentOut,
    StudentUpdateRequest,
    SuperTutorMetricsIn,
    SuperTutorStatusOut,
    TrialBlueprintOut,
    TrialBlueprintRequest,
)

router = APIRouter(prefix="/agents/preply", tags=["Preply Agent — Modules 2 & 3"])


@router.post("/chat/draft", response_model=ChatDraftResponse)
async def draft_chat_reply(
    payload: ChatDraftRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> ChatDraftResponse:
    res = await generate_safe_chat_replies(db, redis_client, current_user, payload)
    await db.commit()
    return res


@router.get("/funnel/weekly", response_model=ExternalFunnelResponse)
async def weekly_external_funnel(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ExternalFunnelResponse:
    return await get_weekly_external_funnel(db, current_user)


@router.get("/students", response_model=list[StudentOut])
async def get_students(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[StudentOut]:
    return await list_students(db, current_user)


@router.post("/students", response_model=StudentOut, status_code=status.HTTP_201_CREATED)
async def add_student(
    payload: StudentCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> StudentOut:
    res = await create_student(db, current_user, payload)
    await db.commit()
    return res


@router.patch("/students/{student_id}", response_model=StudentOut)
async def patch_student(
    student_id: str,
    payload: StudentUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> StudentOut:
    res = await update_student(db, current_user, student_id, payload)
    await db.commit()
    return res


@router.post("/lessons/trial-blueprint", response_model=TrialBlueprintOut)
async def build_trial_blueprint(
    payload: TrialBlueprintRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> TrialBlueprintOut:
    res = await generate_trial_blueprint(db, redis_client, current_user, payload)
    await db.commit()
    return res


@router.post("/lessons/{lesson_id}/followup", response_model=PostTrialFollowupOut)
async def build_post_trial_followup(
    lesson_id: str,
    payload: PostTrialFollowupRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PostTrialFollowupOut:
    res = await generate_post_trial_followup(db, current_user, lesson_id, payload)
    await db.commit()
    return res


@router.get("/super-tutor", response_model=SuperTutorStatusOut)
async def get_super_tutor_status(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> SuperTutorStatusOut:
    prof = (
        await db.execute(select(TutorProfile).where(TutorProfile.user_id == current_user.id))
    ).scalar_one_or_none()
    raw = prof.super_tutor_metrics if prof and prof.super_tutor_metrics else {}
    return evaluate_super_tutor_metrics(raw)


@router.put("/super-tutor", response_model=SuperTutorStatusOut)
async def update_super_tutor_status(
    payload: SuperTutorMetricsIn,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> SuperTutorStatusOut:
    prof = (
        await db.execute(select(TutorProfile).where(TutorProfile.user_id == current_user.id))
    ).scalar_one_or_none()
    if prof is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please complete onboarding before updating Super Tutor metrics.",
        )
    prof.super_tutor_metrics = payload.model_dump()
    await db.commit()
    return evaluate_super_tutor_metrics(prof.super_tutor_metrics)
