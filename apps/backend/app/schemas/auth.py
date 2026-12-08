from datetime import datetime
from pydantic import BaseModel, Field


class OTPRequest(BaseModel):
    phone_e164: str = Field(..., min_length=8, max_length=24, examples=["+989121234567"])


class OTPVerifyRequest(BaseModel):
    phone_e164: str = Field(..., min_length=8, max_length=24)
    otp_code: str = Field(..., min_length=6, max_length=6)
    full_name: str = Field(default="کاربر ولوآ", min_length=2, max_length=120)
    ui_locale: str = Field(default="fa", pattern="^(fa|en)$")


class PasswordLoginRequest(BaseModel):
    phone: str = Field(..., min_length=8, max_length=24)
    password: str = Field(..., min_length=4, max_length=128)


class RegisterOtpRequest(BaseModel):
    phone: str = Field(..., min_length=8, max_length=24)
    referral_code: str | None = Field(default=None, max_length=32)


class PhoneOnlyRequest(BaseModel):
    phone: str = Field(..., min_length=8, max_length=24)


class OtpCodeVerifyRequest(BaseModel):
    phone: str = Field(..., min_length=8, max_length=24)
    otp_code: str = Field(..., min_length=6, max_length=6)


class RegisterCompleteRequest(BaseModel):
    phone: str = Field(..., min_length=8, max_length=24)
    proof_token: str = Field(..., min_length=16, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=120)
    password: str = Field(..., min_length=6, max_length=128)
    referral_code: str | None = Field(default=None, max_length=32)
    ui_locale: str = Field(default="fa", pattern="^(fa|en)$")


class ForgotCompleteRequest(BaseModel):
    phone: str = Field(..., min_length=8, max_length=24)
    proof_token: str = Field(..., min_length=16, max_length=128)
    new_password: str = Field(..., min_length=6, max_length=128)


class OtpSentOut(BaseModel):
    sent: bool = True
    phone: str
    masked: str
    expires_in_seconds: int = 300
    resend_after_seconds: int = 60
    dev_otp_code: str | None = None


class ProofTokenOut(BaseModel):
    phone: str
    masked: str
    proof_token: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    is_new_user: bool


class ChannelLinkRequest(BaseModel):
    channel_type: str = Field(..., pattern="^(telegram|chrome_ext|pwa_push)$")
    external_id: str = Field(..., min_length=3, max_length=128)


class EntitlementOut(BaseModel):
    module_code: str
    agent_code: str
    billing_cycle: str
    audio_engine: str
    is_enabled: bool
    quota_unit: str
    quota_total: int
    quota_remaining: int
    resets_at: datetime | None


class BoostActivateRequest(BaseModel):
    agent_code: str = Field(default="preply_tutor")
    use_whisper_preview: bool = Field(default=False)
