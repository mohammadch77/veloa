from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import ModuleEntitlement, Subscription, User
from app.schemas.auth import BoostActivateRequest, EntitlementOut
from app.services.policy_guardrail import check_text_policy
from app.services.quota_service import activate_72h_pro_boost

router = APIRouter(tags=["Entitlements & Policy"])


@router.get("/entitlements", response_model=list[EntitlementOut])
async def list_entitlements(
    agent_code: str = Query(default="preply_tutor"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[EntitlementOut]:
    stmt = (
        select(ModuleEntitlement)
        .join(Subscription, ModuleEntitlement.subscription_id == Subscription.id)
        .where(
            ModuleEntitlement.user_id == current_user.id,
            ModuleEntitlement.agent_code == agent_code,
            Subscription.status == "active",
        )
    )
    rows = (await db.execute(stmt)).scalars().all()
    return [
        EntitlementOut(
            module_code=row.module_code,
            agent_code=row.agent_code,
            billing_cycle=row.billing_cycle,
            audio_engine=row.audio_engine,
            is_enabled=row.is_enabled,
            quota_unit=row.quota_unit,
            quota_total=row.quota_total,
            quota_remaining=row.quota_remaining,
            resets_at=row.resets_at,
        )
        for row in rows
    ]


@router.post("/entitlements/activate-72h-boost")
async def activate_boost(
    payload: BoostActivateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    sub = await activate_72h_pro_boost(
        db=db,
        user=current_user,
        agent_code=payload.agent_code,
        use_whisper_preview=payload.use_whisper_preview,
    )
    await db.commit()
    return {
        "status": "activated",
        "subscription_id": sub.id,
        "expires_at": sub.expires_at.isoformat() if sub.expires_at else "",
    }


class PolicyCheckIn(BaseModel):
    text: str
    agent_code: str = "preply_tutor"


@router.post("/policy/check")
async def check_policy_endpoint(payload: PolicyCheckIn) -> dict[str, object]:
    result = check_text_policy(payload.text, agent_code=payload.agent_code)
    return {
        "passed": result.passed,
        "violations": [
            {
                "rule_code": v.rule_code,
                "description": v.description,
                "matched_snippet": v.matched_snippet,
            }
            for v in result.violations
        ],
        "sanitized_text": result.sanitized_text,
    }
