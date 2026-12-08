import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    JSON,
    Numeric,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def new_uuid() -> str:
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    email: Mapped[str | None] = mapped_column(String(255), unique=True, nullable=True)
    phone_e164: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    referral_code: Mapped[str | None] = mapped_column(String(32), nullable=True)
    token_balance: Mapped[int] = mapped_column(Integer, nullable=False, default=120)
    preferred_model_tier: Mapped[str] = mapped_column(String(20), nullable=False, default="economic")
    ui_locale: Mapped[str] = mapped_column(String(10), nullable=False, default="fa")
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="active")
    trial_used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)

    channels: Mapped[list["UserChannel"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    tutor_profile: Mapped["TutorProfile | None"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")
    subscriptions: Mapped[list["Subscription"]] = relationship(back_populates="user", cascade="all, delete-orphan")


class UserChannel(Base):
    __tablename__ = "user_channels"
    __table_args__ = (
        UniqueConstraint("channel_type", "external_id", name="uq_user_channels_type_external"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    channel_type: Mapped[str] = mapped_column(String(20), nullable=False)  # telegram, chrome_ext, pwa_push
    external_id: Mapped[str] = mapped_column(String(128), nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    last_active_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)

    user: Mapped["User"] = relationship(back_populates="channels")


class TutorProfile(Base):
    __tablename__ = "tutor_profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    agent_code: Mapped[str] = mapped_column(String(40), nullable=False, default="preply_tutor", index=True)
    target_language: Mapped[str] = mapped_column(String(40), nullable=False)
    native_language: Mapped[str] = mapped_column(String(40), nullable=False)
    spoken_languages: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False, default=list)
    region_country: Mapped[str] = mapped_column(String(60), nullable=False)
    timezone: Mapped[str] = mapped_column(String(64), nullable=False)
    is_native_speaker: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    experience_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    certifications: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    current_hourly_usd: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    preply_review_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    preply_avg_rating: Mapped[Decimal | None] = mapped_column(Numeric(3, 2), nullable=True)
    super_tutor_metrics: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)

    user: Mapped["User"] = relationship(back_populates="tutor_profile")
    drafts: Mapped[list["ProfileDraft"]] = relationship(back_populates="tutor_profile", cascade="all, delete-orphan")


class MarketBenchmark(Base):
    __tablename__ = "market_benchmarks"
    __table_args__ = (
        UniqueConstraint(
            "agent_code",
            "target_language",
            "region_group",
            "is_native_bucket",
            "niche_slug",
            name="uq_market_benchmark_bucket",
        ),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    agent_code: Mapped[str] = mapped_column(String(40), nullable=False, default="preply_tutor")
    target_language: Mapped[str] = mapped_column(String(40), nullable=False)
    region_group: Mapped[str] = mapped_column(String(60), nullable=False)
    is_native_bucket: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    niche_slug: Mapped[str] = mapped_column(String(80), nullable=False)
    entry_price_p25: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    median_price_p50: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    top_price_p90: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    peak_utc_hours: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False, default=list)
    winning_patterns: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)
    refreshed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)


class ProfileDraft(Base):
    __tablename__ = "profile_drafts"
    __table_args__ = (
        CheckConstraint("audit_score >= 0 AND audit_score <= 100", name="ck_profile_draft_audit_score"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    tutor_profile_id: Mapped[str] = mapped_column(String(36), ForeignKey("tutor_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    benchmark_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("market_benchmarks.id"), nullable=True)
    model_tier: Mapped[str] = mapped_column(String(20), nullable=False, default="economic")
    access_level: Mapped[str] = mapped_column(String(20), nullable=False, default="preview_locked")  # preview_locked | full_unlocked
    audit_score: Mapped[int] = mapped_column(SmallInteger, nullable=False, default=0)
    audit_findings: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    niche_title: Mapped[str] = mapped_column(String(150), nullable=False)
    headline: Mapped[str] = mapped_column(String(180), nullable=False)
    bio_sections: Mapped[dict[str, str]] = mapped_column(JSON, nullable=False, default=dict)
    video_script: Mapped[str] = mapped_column(Text, nullable=False)
    recommended_price: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    policy_check_passed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    policy_warnings: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)

    tutor_profile: Mapped["TutorProfile"] = relationship(back_populates="drafts")


class Subscription(Base):
    __tablename__ = "subscriptions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    agent_code: Mapped[str] = mapped_column(String(40), nullable=False, default="preply_tutor", index=True)
    plan_mode: Mapped[str] = mapped_column(String(25), nullable=False)  # free_forever, trial_72h_boost, one_time_launch, modular_monthly, audio_pack
    model_tier: Mapped[str] = mapped_column(String(20), nullable=False, default="economic")  # economic | strong
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="active")  # active, past_due, canceled, expired
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)

    user: Mapped["User"] = relationship(back_populates="subscriptions")
    entitlements: Mapped[list["ModuleEntitlement"]] = relationship(back_populates="subscription", cascade="all, delete-orphan")


class ModuleEntitlement(Base):
    __tablename__ = "module_entitlements"
    __table_args__ = (
        UniqueConstraint("subscription_id", "module_code", name="uq_sub_module"),
        CheckConstraint("quota_remaining >= 0", name="ck_quota_remaining_non_negative"),
        Index("idx_entitlements_user_agent_module", "user_id", "agent_code", "module_code"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subscription_id: Mapped[str] = mapped_column(String(36), ForeignKey("subscriptions.id", ondelete="CASCADE"), nullable=False)
    agent_code: Mapped[str] = mapped_column(String(40), nullable=False, default="preply_tutor")
    module_code: Mapped[str] = mapped_column(String(30), nullable=False)  # mod_1_profile, mod_2_chat, mod_3_crm, mod_4_live_audio
    billing_cycle: Mapped[str] = mapped_column(String(20), nullable=False)  # free_hook, trial_72h, one_time, monthly, metered_pack
    audio_engine: Mapped[str] = mapped_column(String(25), nullable=False, default="none")  # none, browser_web_speech, whisper_1
    is_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    quota_unit: Mapped[str] = mapped_column(String(20), nullable=False)  # previews, runs, messages, seconds
    quota_total: Mapped[int] = mapped_column(Integer, nullable=False)
    quota_remaining: Mapped[int] = mapped_column(Integer, nullable=False)
    resets_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    subscription: Mapped["Subscription"] = relationship(back_populates="entitlements")


class UsageLedger(Base):
    __tablename__ = "usage_ledger"
    __table_args__ = (
        Index("idx_usage_user_created", "user_id", "created_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    agent_code: Mapped[str] = mapped_column(String(40), nullable=False, default="preply_tutor")
    module_code: Mapped[str] = mapped_column(String(30), nullable=False)
    arvan_model_id: Mapped[str] = mapped_column(String(80), nullable=False)
    input_tokens: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    output_tokens: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    audio_seconds: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    estimated_cost_irr: Mapped[int] = mapped_column(BigInteger, nullable=False, default=0)
    veloa_tokens_charged: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)


class Student(Base):
    __tablename__ = "students"
    __table_args__ = (
        Index("idx_students_user_stage", "user_id", "funnel_stage"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    agent_code: Mapped[str] = mapped_column(String(40), nullable=False, default="preply_tutor")
    display_name: Mapped[str] = mapped_column(String(100), nullable=False)
    goal_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    cefr_level: Mapped[str | None] = mapped_column(String(10), nullable=True)
    funnel_stage: Mapped[str] = mapped_column(String(25), nullable=False, default="inquiry")
    review_requested: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)


class ChatInteraction(Base):
    __tablename__ = "chat_interactions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("students.id", ondelete="SET NULL"), nullable=True)
    agent_code: Mapped[str] = mapped_column(String(40), nullable=False, default="preply_tutor")
    source_channel: Mapped[str] = mapped_column(String(20), nullable=False)  # chrome_ext, telegram_bot
    student_message: Mapped[str] = mapped_column(Text, nullable=False)
    suggested_replies: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False, default=list)
    policy_blocked: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)


class Lesson(Base):
    __tablename__ = "lessons"
    __table_args__ = (
        Index("idx_lessons_user_sched", "user_id", "scheduled_at"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    student_id: Mapped[str] = mapped_column(String(36), ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    lesson_type: Mapped[str] = mapped_column(String(20), nullable=False, default="trial")  # trial | regular
    scheduled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    duration_minutes: Mapped[int] = mapped_column(Integer, nullable=False, default=50)
    trial_blueprint: Mapped[dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    status: Mapped[str] = mapped_column(String(25), nullable=False, default="scheduled")
    audio_engine_used: Mapped[str] = mapped_column(String(25), nullable=False, default="none")
    live_audio_secs: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)


class LessonSummary(Base):
    __tablename__ = "lesson_summaries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    lesson_id: Mapped[str] = mapped_column(String(36), ForeignKey("lessons.id", ondelete="CASCADE"), unique=True, nullable=False)
    vocabulary_list: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False, default=list)
    grammar_fixes: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False, default=list)
    homework_plan: Mapped[str] = mapped_column(Text, nullable=False)
    followup_message: Mapped[str] = mapped_column(Text, nullable=False)
    sent_within_24h: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)


class StudentMemory(Base):
    __tablename__ = "student_memories"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id: Mapped[str] = mapped_column(String(36), ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    memory_text: Mapped[str] = mapped_column(Text, nullable=False)
    # Stored as JSON in dev/SQLite tests and migrated as vector(1024) in PostgreSQL pgvector
    embedding_json: Mapped[list[float]] = mapped_column(JSON, nullable=False, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)


class PaymentTransaction(Base):
    __tablename__ = "payment_transactions"
    __table_args__ = (
        Index("idx_payments_user_status", "user_id", "status"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    agent_code: Mapped[str] = mapped_column(String(40), nullable=False, default="preply_tutor")
    gateway: Mapped[str] = mapped_column(String(20), nullable=False, default="sandbox")  # zarinpal | stripe | sandbox
    currency: Mapped[str] = mapped_column(String(10), nullable=False, default="IRR")     # IRR | USD
    amount: Mapped[int] = mapped_column(BigInteger, nullable=False)                      # Rials or USD cents
    model_tier: Mapped[str] = mapped_column(String(20), nullable=False, default="economic")
    items_json: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    authority: Mapped[str] = mapped_column(String(128), unique=True, nullable=False)
    ref_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending")   # pending | paid | failed
    bonus_mod1_unlocked: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
