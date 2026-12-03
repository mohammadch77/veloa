from decimal import Decimal
from typing import Any
from pydantic import BaseModel, Field


class SpokenLanguageItem(BaseModel):
    lang: str = Field(..., min_length=2, max_length=40)
    level: str = Field(default="fluent", min_length=2, max_length=20)


class TutorOnboardingRequest(BaseModel):
    target_language: str = Field(..., min_length=2, max_length=40, examples=["de", "en", "fr"])
    native_language: str = Field(..., min_length=2, max_length=40, examples=["fa", "ar", "tr"])
    spoken_languages: list[SpokenLanguageItem] = Field(default_factory=list)
    region_country: str = Field(..., min_length=2, max_length=60, examples=["Iran", "Germany", "Turkey"])
    timezone: str = Field(default="Asia/Tehran", min_length=3, max_length=64)
    is_native_speaker: bool = Field(default=False)
    experience_summary: str = Field(default="", max_length=2000)
    certifications: list[str] = Field(default_factory=list)
    current_hourly_usd: Decimal | None = Field(default=None, ge=Decimal("3.00"), le=Decimal("200.00"))
    preply_review_count: int = Field(default=0, ge=0, le=5000)
    existing_headline: str | None = Field(default=None, max_length=200)
    existing_bio: str | None = Field(default=None, max_length=3000)


class TutorOnboardingResponse(BaseModel):
    tutor_profile_id: str
    agent_code: str
    target_language: str
    native_language: str
    region_country: str
    timezone: str
    is_native_speaker: bool
    preply_review_count: int


class ProfileGenerateRequest(BaseModel):
    existing_headline: str | None = Field(default=None, max_length=200)
    existing_bio: str | None = Field(default=None, max_length=3000)
    preferred_niche: str | None = Field(default=None, max_length=120)


class ProfileDraftOut(BaseModel):
    id: str
    access_level: str
    is_locked: bool
    audit_score: int
    audit_findings: list[str]
    unfair_advantage: str
    niche_title: str
    recommended_price: float
    pricing_ladder: dict[str, Any]
    headline: str
    bio_sections: dict[str, str | None]
    video_script: str | None
    video_checklist: list[str]
    availability_heatmap: list[dict[str, Any]] | None
    locked_sections: list[str] = Field(default_factory=list)
    policy_check_passed: bool
    policy_warnings: list[str] = Field(default_factory=list)
    model_used: str
    quota_remaining: int | None = None
