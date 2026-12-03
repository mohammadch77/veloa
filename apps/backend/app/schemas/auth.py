from datetime import datetime
from pydantic import BaseModel, Field


class OTPRequest(BaseModel):
    phone_e164: str = Field(..., min_length=8, max_length=20, examples=["+989121234567"])


class OTPVerifyRequest(BaseModel):
    phone_e164: str = Field(..., min_length=8, max_length=20)
    otp_code: str = Field(..., min_length=6, max_length=6)
    full_name: str = Field(default="Tutor", min_length=2, max_length=120)
    ui_locale: str = Field(default="fa", pattern="^(fa|en)$")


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
