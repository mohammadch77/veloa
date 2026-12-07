from datetime import datetime, timezone

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.core.redis_client import get_redis
from app.core.security import create_access_token, generate_otp_code, get_current_user
from app.models.entities import User, UserChannel
from app.schemas.auth import (
    ChannelLinkRequest,
    OTPRequest,
    OTPVerifyRequest,
    TokenResponse,
)
from app.services.quota_service import provision_free_forever_hook

router = APIRouter(prefix="/auth", tags=["Auth & Channels"])


def _normalize_phone(raw: str) -> str:
    cleaned = raw.strip().replace(" ", "").replace("-", "")
    if cleaned.startswith("00"):
        cleaned = "+" + cleaned[2:]
    elif cleaned.startswith("09") and len(cleaned) == 11:
        cleaned = "+98" + cleaned[1:]
    elif cleaned.startswith("989") and len(cleaned) == 12:
        cleaned = "+" + cleaned
    return cleaned


@router.post("/otp/request")
async def request_otp(
    payload: OTPRequest,
    redis_client: aioredis.Redis = Depends(get_redis),
) -> dict[str, str | bool]:
    phone = _normalize_phone(payload.phone_e164)
    otp_code = generate_otp_code()
    otp_key = f"veloa:otp:{phone}"
    await redis_client.set(otp_key, otp_code, ex=300)  # 5 minutes TTL

    settings = get_settings()
    response: dict[str, str | bool] = {"sent": True, "expires_in_seconds": "300"}
    if settings.APP_ENV == "development":
        response["dev_otp_code"] = otp_code
    return response


@router.post("/otp/verify", response_model=TokenResponse)
async def verify_otp(
    payload: OTPVerifyRequest,
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> TokenResponse:
    phone = _normalize_phone(payload.phone_e164)
    otp_key = f"veloa:otp:{phone}"
    stored_code = await redis_client.get(otp_key)
    if not stored_code or stored_code != payload.otp_code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired OTP code",
        )
    await redis_client.delete(otp_key)

    result = await db.execute(select(User).where(User.phone_e164 == phone))
    user = result.scalar_one_or_none()
    is_new = False

    if user is None:
        is_new = True
        user = User(
            phone_e164=phone,
            full_name=payload.full_name,
            ui_locale=payload.ui_locale,
        )
        db.add(user)
        await db.flush()
        await provision_free_forever_hook(db, user, agent_code="preply_tutor")

    await db.commit()
    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user_id=user.id, is_new_user=is_new)


@router.post("/channels/link")
async def link_channel(
    payload: ChannelLinkRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str | bool]:
    channel = UserChannel(
        user_id=current_user.id,
        channel_type=payload.channel_type,
        external_id=payload.external_id,
        is_verified=True,
        last_active_at=datetime.now(timezone.utc),
    )
    db.add(channel)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"This {payload.channel_type} account is already linked to another Veloa user.",
        ) from exc
    return {"linked": True, "channel_type": payload.channel_type}
