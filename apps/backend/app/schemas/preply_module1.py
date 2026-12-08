from decimal import Decimal
from typing import Any, Literal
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
    experience_summary: str = Field(default="", max_length=2500)
    certifications: list[str] = Field(default_factory=list)
    current_hourly_usd: Decimal | None = Field(default=None, ge=Decimal("3.00"), le=Decimal("200.00"))
    preply_review_count: int = Field(default=0, ge=0, le=5000)
    existing_headline: str | None = Field(default=None, max_length=200)
    existing_bio: str | None = Field(default=None, max_length=3500)

    # Deep personalized tutor interview fields
    target_audience: list[str] = Field(default_factory=list)
    target_levels: list[str] = Field(default_factory=list)
    specialties: list[str] = Field(default_factory=list)
    teaching_methodology: str = Field(default="", max_length=2000)
    unique_story_hook: str = Field(default="", max_length=2000)
    tone_preference: str = Field(default="warm_friendly", max_length=40)
    weekly_hours_available: int = Field(default=15, ge=1, le=80)
    preply_profile_url: str | None = Field(default=None, max_length=300)


class TutorOnboardingResponse(BaseModel):
    tutor_profile_id: str
    agent_code: str
    target_language: str
    native_language: str
    spoken_languages: list[SpokenLanguageItem] = Field(default_factory=list)
    region_country: str
    timezone: str
    is_native_speaker: bool
    experience_summary: str = ""
    certifications: list[str] = Field(default_factory=list)
    preply_review_count: int
    existing_headline: str | None = None
    existing_bio: str | None = None
    target_audience: list[str] = Field(default_factory=list)
    target_levels: list[str] = Field(default_factory=list)
    specialties: list[str] = Field(default_factory=list)
    teaching_methodology: str = ""
    unique_story_hook: str = ""
    tone_preference: str = "warm_friendly"
    weekly_hours_available: int = 20
    preply_profile_url: str | None = None
    last_live_market: dict[str, Any] | None = None


class ProfileGenerateRequest(BaseModel):
    existing_headline: str | None = Field(default=None, max_length=200)
    existing_bio: str | None = Field(default=None, max_length=3500)
    preferred_niche: str | None = Field(default=None, max_length=150)
    run_live_market_scan: bool = Field(default=True)
    preply_profile_url: str | None = Field(default=None, max_length=300)


class MarketScanRequest(BaseModel):
    target_language: str = Field(..., min_length=2, max_length=40)
    native_language: str = Field(default="fa", min_length=2, max_length=40)
    is_native_speaker: bool = Field(default=False)
    preply_profile_url: str | None = Field(default=None, max_length=300)


class CompetitorSampleOut(BaseModel):
    headline: str
    price_usd: float
    is_super_tutor: bool = False


class LiveMarketSnapshotOut(BaseModel):
    source: str
    checked_url: str
    total_tutors_estimate: int | None = None
    sampled_count: int = 0
    price_min_usd: float
    price_median_usd: float
    price_max_usd: float
    suggested_entry_usd: float
    super_tutor_share_pct: int = 0
    top_competitors: list[CompetitorSampleOut] = Field(default_factory=list)
    market_insights_fa: list[str] = Field(default_factory=list)
    existing_profile_scan: dict[str, Any] | None = None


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
    live_market: LiveMarketSnapshotOut | None = None


class RefineChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., max_length=2500)


class ProfileSectionRefineRequest(BaseModel):
    section: Literal["headline", "intro", "experience", "motivation", "cta", "video_script"]
    instruction: str = Field(..., min_length=2, max_length=1500)
    history: list[RefineChatTurn] = Field(default_factory=list)


class ProfileSectionRefineOut(BaseModel):
    draft_id: str
    section: str
    updated_text: str
    assistant_reply_fa: str
    policy_check_passed: bool
    policy_warnings: list[str] = Field(default_factory=list)
    model_used: str
