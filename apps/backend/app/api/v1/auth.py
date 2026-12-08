from datetime import datetime, timezone

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.core.redis_client import get_redis
from app.core.security import (
    create_access_token,
    generate_otp_code,
    generate_proof_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.models.entities import User, UserChannel
from app.schemas.auth import (
    ChannelLinkRequest,
    ForgotCompleteRequest,
    OTPRequest,
    OTPVerifyRequest,
    OtpCodeVerifyRequest,
    OtpSentOut,
    PasswordLoginRequest,
    PhoneOnlyRequest,
    ProofTokenOut,
    RegisterCompleteRequest,
    RegisterOtpRequest,
    TokenResponse,
)
from app.services.quota_service import provision_free_forever_hook

router = APIRouter(prefix="/auth", tags=["Auth & Channels"])

_DIGIT_TRANS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")


def _to_latin_digits(raw: str) -> str:
    return raw.translate(_DIGIT_TRANS)


def _normalize_phone(raw: str) -> str:
    cleaned = _to_latin_digits(raw).strip().replace(" ", "").replace("-", "")
    if cleaned.startswith("00"):
        cleaned = "+" + cleaned[2:]
    elif cleaned.startswith("09") and len(cleaned) == 11:
        cleaned = "+98" + cleaned[1:]
    elif cleaned.startswith("989") and len(cleaned) == 12:
        cleaned = "+" + cleaned
    elif cleaned.startswith("9") and len(cleaned) == 10:
        cleaned = "+98" + cleaned
    return cleaned


def _validate_phone_or_400(raw: str) -> str:
    phone = _normalize_phone(raw)
    digits_only = phone.lstrip("+")
    if not digits_only.isdigit() or len(digits_only) < 10 or len(digits_only) > 15:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="شماره موبایل واردشده معتبر نیست. لطفاً مانند 09123456789 وارد کنید.",
        )
    return phone


def _mask_phone(phone_e164: str) -> str:
    local = "0" + phone_e164[3:] if phone_e164.startswith("+98") else phone_e164
    if len(local) >= 8:
        return f"{local[:4]}***{local[-4:]}"
    return local


async def _issue_otp(
    redis_client: aioredis.Redis,
    purpose: str,
    phone: str,
) -> OtpSentOut:
    otp_code = generate_otp_code()
    otp_key = f"veloa:otp:{purpose}:{phone}"
    await redis_client.set(otp_key, otp_code, ex=300)  # 5 min TTL

    settings = get_settings()
    return OtpSentOut(
        sent=True,
        phone=phone,
        masked=_mask_phone(phone),
        expires_in_seconds=300,
        resend_after_seconds=60,
        dev_otp_code=otp_code if settings.APP_ENV == "development" else None,
    )


async def _consume_otp_or_400(
    redis_client: aioredis.Redis,
    purpose: str,
    phone: str,
    code_raw: str,
) -> None:
    code = _to_latin_digits(code_raw).strip()
    otp_key = f"veloa:otp:{purpose}:{phone}"
    stored_code = await redis_client.get(otp_key)
    if not stored_code or stored_code != code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="کد تأیید نامعتبر است یا منقضی شده است.",
        )
    await redis_client.delete(otp_key)


# =============================================================================
# 1. LEGACY / QUICK OTP ENDPOINTS (100% BACKWARD COMPATIBLE)
# =============================================================================


@router.post("/otp/request")
async def request_otp(
    payload: OTPRequest,
    redis_client: aioredis.Redis = Depends(get_redis),
) -> dict[str, str | bool]:
    phone = _validate_phone_or_400(payload.phone_e164)
    otp_code = generate_otp_code()
    otp_key = f"veloa:otp:{phone}"
    await redis_client.set(otp_key, otp_code, ex=300)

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
    phone = _validate_phone_or_400(payload.phone_e164)
    code = _to_latin_digits(payload.otp_code).strip()
    otp_key = f"veloa:otp:{phone}"
    stored_code = await redis_client.get(otp_key)
    if not stored_code or stored_code != code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="کد تأیید نامعتبر است یا منقضی شده است.",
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


# =============================================================================
# 2. AVINA-GRADE LOGIN WITH PHONE + PASSWORD
# =============================================================================


@router.post("/login/password", response_model=TokenResponse)
async def login_with_password(
    payload: PasswordLoginRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    phone = _validate_phone_or_400(payload.phone)
    result = await db.execute(select(User).where(User.phone_e164 == phone))
    user = result.scalar_one_or_none()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="حسابی با این شماره موبایل پیدا نشد. می‌توانید ثبت‌نام کنید یا با کد پیامکی وارد شوید.",
        )
    if user.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="این حساب کاربری غیرفعال است.",
        )
    if not user.password_hash:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="برای این حساب هنوز رمز عبور تنظیم نشده است. از «ورود با کد پیامکی» یا «فراموشی رمز عبور» استفاده کنید.",
        )
    if not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="شماره موبایل یا رمز عبور اشتباه است.",
        )

    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user_id=user.id, is_new_user=False)


# =============================================================================
# 3. AVINA-GRADE LOGIN WITH SMS OTP
# =============================================================================


@router.post("/login/otp/request", response_model=OtpSentOut)
async def request_login_otp(
    payload: PhoneOnlyRequest,
    redis_client: aioredis.Redis = Depends(get_redis),
) -> OtpSentOut:
    phone = _validate_phone_or_400(payload.phone)
    return await _issue_otp(redis_client, "login", phone)


@router.post("/login/otp/verify", response_model=TokenResponse)
async def verify_login_otp(
    payload: OtpCodeVerifyRequest,
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> TokenResponse:
    phone = _validate_phone_or_400(payload.phone)
    await _consume_otp_or_400(redis_client, "login", phone, payload.otp_code)

    result = await db.execute(select(User).where(User.phone_e164 == phone))
    user = result.scalar_one_or_none()
    is_new = False
    if user is None:
        is_new = True
        user = User(phone_e164=phone, full_name="کاربر ولوآ", ui_locale="fa")
        db.add(user)
        await db.flush()
        await provision_free_forever_hook(db, user, agent_code="preply_tutor")
        await db.commit()

    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user_id=user.id, is_new_user=is_new)


# =============================================================================
# 4. AVINA-GRADE 3-STEP REGISTRATION (PHONE+REF -> OTP -> NAME+PASSWORD)
# =============================================================================


@router.post("/register/request-otp", response_model=OtpSentOut)
async def register_request_otp(
    payload: RegisterOtpRequest,
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> OtpSentOut:
    phone = _validate_phone_or_400(payload.phone)
    existing = await db.execute(select(User).where(User.phone_e164 == phone))
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="این شماره موبایل قبلاً ثبت‌نام شده است. لطفاً وارد حساب خود شوید.",
        )
    return await _issue_otp(redis_client, "register", phone)


@router.post("/register/verify-otp", response_model=ProofTokenOut)
async def register_verify_otp(
    payload: OtpCodeVerifyRequest,
    redis_client: aioredis.Redis = Depends(get_redis),
) -> ProofTokenOut:
    phone = _validate_phone_or_400(payload.phone)
    await _consume_otp_or_400(redis_client, "register", phone, payload.otp_code)

    proof = generate_proof_token()
    await redis_client.set(f"veloa:proof:register:{phone}", proof, ex=600)
    return ProofTokenOut(phone=phone, masked=_mask_phone(phone), proof_token=proof)


@router.post("/register/complete", response_model=TokenResponse)
async def register_complete(
    payload: RegisterCompleteRequest,
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> TokenResponse:
    phone = _validate_phone_or_400(payload.phone)
    proof_key = f"veloa:proof:register:{phone}"
    stored_proof = await redis_client.get(proof_key)
    if not stored_proof or stored_proof != payload.proof_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="زمان تأیید ثبت‌نام به پایان رسیده است. لطفاً دوباره کد تأیید دریافت کنید.",
        )
    await redis_client.delete(proof_key)

    existing = await db.execute(select(User).where(User.phone_e164 == phone))
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="این شماره موبایل قبلاً ثبت‌نام شده است.",
        )

    user = User(
        phone_e164=phone,
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
        referral_code=(payload.referral_code or "").strip() or None,
        ui_locale=payload.ui_locale,
    )
    db.add(user)
    await db.flush()
    await provision_free_forever_hook(db, user, agent_code="preply_tutor")
    await db.commit()

    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user_id=user.id, is_new_user=True)


# =============================================================================
# 5. AVINA-GRADE 3-STEP FORGOT PASSWORD (PHONE -> OTP -> NEW PASSWORD)
# =============================================================================


@router.post("/forgot/request-otp", response_model=OtpSentOut)
async def forgot_request_otp(
    payload: PhoneOnlyRequest,
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> OtpSentOut:
    phone = _validate_phone_or_400(payload.phone)
    existing = await db.execute(select(User).where(User.phone_e164 == phone))
    if existing.scalar_one_or_none() is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="حسابی با این شماره موبایل پیدا نشد. ابتدا ثبت‌نام کنید.",
        )
    return await _issue_otp(redis_client, "forgot", phone)


@router.post("/forgot/verify-otp", response_model=ProofTokenOut)
async def forgot_verify_otp(
    payload: OtpCodeVerifyRequest,
    redis_client: aioredis.Redis = Depends(get_redis),
) -> ProofTokenOut:
    phone = _validate_phone_or_400(payload.phone)
    await _consume_otp_or_400(redis_client, "forgot", phone, payload.otp_code)

    proof = generate_proof_token()
    await redis_client.set(f"veloa:proof:forgot:{phone}", proof, ex=600)
    return ProofTokenOut(phone=phone, masked=_mask_phone(phone), proof_token=proof)


@router.post("/forgot/complete", response_model=TokenResponse)
async def forgot_complete(
    payload: ForgotCompleteRequest,
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> TokenResponse:
    phone = _validate_phone_or_400(payload.phone)
    proof_key = f"veloa:proof:forgot:{phone}"
    stored_proof = await redis_client.get(proof_key)
    if not stored_proof or stored_proof != payload.proof_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="نشست بازیابی رمز منقضی شده است. لطفاً دوباره کد تأیید دریافت کنید.",
        )
    await redis_client.delete(proof_key)

    result = await db.execute(select(User).where(User.phone_e164 == phone))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="حساب کاربری یافت نشد.",
        )

    user.password_hash = hash_password(payload.new_password)
    await db.commit()

    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user_id=user.id, is_new_user=False)


# =============================================================================
# 6. CHANNELS LINK
# =============================================================================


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
