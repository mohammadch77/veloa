from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field


class ChatDraftRequest(BaseModel):
    student_message: str = Field(..., min_length=2, max_length=2000)
    student_id: str | None = Field(default=None)
    source_channel: str = Field(default="chrome_ext", pattern="^(chrome_ext|telegram_bot|web)$")
    student_name: str | None = Field(default=None, max_length=80)


class ChatReplyOption(BaseModel):
    label: str
    strategy: str
    text: str
    policy_passed: bool


class ChatDraftResponse(BaseModel):
    interaction_id: int
    replies: list[ChatReplyOption]
    policy_check_passed: bool
    policy_warnings: list[str] = Field(default_factory=list)
    quota_remaining: int
    model_used: str


class ExternalContentIdea(BaseModel):
    platform: str
    hook: str
    script: str
    cta: str


class ExternalFunnelResponse(BaseModel):
    niche: str
    weekly_ideas: list[ExternalContentIdea]


class StudentCreateRequest(BaseModel):
    display_name: str = Field(..., min_length=1, max_length=100)
    goal_summary: str = Field(default="", max_length=1000)
    cefr_level: str | None = Field(default="A2", max_length=10)
    funnel_stage: str = Field(
        default="inquiry",
        pattern="^(inquiry|trial_booked|trial_done|subscribed|churned)$",
    )


class StudentUpdateRequest(BaseModel):
    goal_summary: str | None = Field(default=None, max_length=1000)
    cefr_level: str | None = Field(default=None, max_length=10)
    funnel_stage: str | None = Field(
        default=None,
        pattern="^(inquiry|trial_booked|trial_done|subscribed|churned)$",
    )
    review_requested: bool | None = None


class StudentOut(BaseModel):
    id: str
    display_name: str
    goal_summary: str | None
    cefr_level: str | None
    funnel_stage: str
    review_requested: bool
    created_at: datetime


class TrialBlueprintRequest(BaseModel):
    student_id: str
    duration_minutes: int = Field(default=25, ge=25, le=60)
    tutor_intro_style: str = Field(default="", max_length=1500)
    teaching_methodology: str = Field(default="", max_length=2000)
    materials_and_books: str = Field(default="", max_length=1000)
    mini_lesson_topic: str = Field(default="", max_length=500)
    student_background_notes: str = Field(default="", max_length=1500)
    subscription_offer_plan: str = Field(default="۲ جلسه در هفته", max_length=120)


class TrialBlueprintBlock(BaseModel):
    minute_range: str
    duration_minutes: int = Field(default=5)
    block_type: str = Field(default="discovery")  # discovery | tutor_method | actual_lesson | feedback_close
    title: str
    script_prompts: list[str]
    goal: str


class TrialBlueprintOut(BaseModel):
    lesson_id: str
    student_id: str
    duration_minutes: int
    lesson_minutes_allocated: int = Field(default=8)
    blocks: list[TrialBlueprintBlock]
    conversion_tip: str
    quota_remaining: int
    model_used: str


class PostTrialFollowupRequest(BaseModel):
    tutor_notes: str = Field(..., min_length=5, max_length=2500)


class PostTrialFollowupOut(BaseModel):
    lesson_id: str
    vocabulary_list: list[dict[str, str]]
    grammar_fixes: list[dict[str, str]]
    homework_plan: str
    followup_message: str
    policy_check_passed: bool
    model_used: str


class SuperTutorMetricsIn(BaseModel):
    lessons_90d: int = Field(default=0, ge=0, le=2000)
    avg_rating: float = Field(default=5.0, ge=0.0, le=5.0)
    trial_conversion_pct: float = Field(default=0.0, ge=0.0, le=100.0)
    response_24h_pct: float = Field(default=100.0, ge=0.0, le=100.0)
    followup_24h_pct: float = Field(default=100.0, ge=0.0, le=100.0)
    classroom_usage_pct: float = Field(default=100.0, ge=0.0, le=100.0)
    unexcused_absences: int = Field(default=0, ge=0, le=100)
    trial_cancel_pct: float = Field(default=0.0, ge=0.0, le=100.0)
    regular_cancel_pct: float = Field(default=0.0, ge=0.0, le=100.0)


class SuperTutorCriterion(BaseModel):
    key: str
    label_fa: str
    current_value: str
    target_label: str
    met: bool


class SuperTutorStatusOut(BaseModel):
    overall_readiness_pct: int
    is_eligible_now: bool
    criteria: list[SuperTutorCriterion]
    action_items: list[str]
    cancellation_guard_tip: str
    raw_metrics: dict[str, Any]
