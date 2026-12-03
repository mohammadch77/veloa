"""Initial Veloa multi-agent schema with pgvector support.

Revision ID: 0001_initial_veloa
Revises:
Create Date: 2026-12-03
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial_veloa"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    is_pg = bind.dialect.name == "postgresql"
    has_pgvector = False
    if is_pg:
        row = bind.execute(
            sa.text("SELECT 1 FROM pg_available_extensions WHERE name = 'vector'")
        ).fetchone()
        if row is not None:
            op.execute("CREATE EXTENSION IF NOT EXISTS vector")
            has_pgvector = True

    op.create_table(
        "users",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("email", sa.String(255), unique=True, nullable=True),
        sa.Column("phone_e164", sa.String(20), unique=True, nullable=False),
        sa.Column("full_name", sa.String(120), nullable=False),
        sa.Column("ui_locale", sa.String(10), nullable=False, server_default="fa"),
        sa.Column("status", sa.String(20), nullable=False, server_default="active"),
        sa.Column("trial_used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_users_phone_e164", "users", ["phone_e164"])

    op.create_table(
        "user_channels",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("channel_type", sa.String(20), nullable=False),
        sa.Column("external_id", sa.String(128), nullable=False),
        sa.Column("is_verified", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("last_active_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("channel_type", "external_id", name="uq_user_channels_type_external"),
    )
    op.create_index("ix_user_channels_user_id", "user_channels", ["user_id"])

    op.create_table(
        "tutor_profiles",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False),
        sa.Column("agent_code", sa.String(40), nullable=False, server_default="preply_tutor"),
        sa.Column("target_language", sa.String(40), nullable=False),
        sa.Column("native_language", sa.String(40), nullable=False),
        sa.Column("spoken_languages", sa.JSON(), nullable=False),
        sa.Column("region_country", sa.String(60), nullable=False),
        sa.Column("timezone", sa.String(64), nullable=False),
        sa.Column("is_native_speaker", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("experience_summary", sa.Text(), nullable=True),
        sa.Column("certifications", sa.JSON(), nullable=False),
        sa.Column("current_hourly_usd", sa.Numeric(6, 2), nullable=True),
        sa.Column("preply_review_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("preply_avg_rating", sa.Numeric(3, 2), nullable=True),
        sa.Column("super_tutor_metrics", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_tutor_profiles_agent_code", "tutor_profiles", ["agent_code"])

    op.create_table(
        "market_benchmarks",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("agent_code", sa.String(40), nullable=False, server_default="preply_tutor"),
        sa.Column("target_language", sa.String(40), nullable=False),
        sa.Column("region_group", sa.String(60), nullable=False),
        sa.Column("is_native_bucket", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("niche_slug", sa.String(80), nullable=False),
        sa.Column("entry_price_p25", sa.Numeric(6, 2), nullable=False),
        sa.Column("median_price_p50", sa.Numeric(6, 2), nullable=False),
        sa.Column("top_price_p90", sa.Numeric(6, 2), nullable=False),
        sa.Column("peak_utc_hours", sa.JSON(), nullable=False),
        sa.Column("winning_patterns", sa.JSON(), nullable=False),
        sa.Column("refreshed_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint(
            "agent_code",
            "target_language",
            "region_group",
            "is_native_bucket",
            "niche_slug",
            name="uq_market_benchmark_bucket",
        ),
    )

    op.create_table(
        "profile_drafts",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("tutor_profile_id", sa.String(36), sa.ForeignKey("tutor_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("benchmark_id", sa.String(36), sa.ForeignKey("market_benchmarks.id"), nullable=True),
        sa.Column("model_tier", sa.String(20), nullable=False, server_default="economic"),
        sa.Column("access_level", sa.String(20), nullable=False, server_default="preview_locked"),
        sa.Column("audit_score", sa.SmallInteger(), nullable=False, server_default="0"),
        sa.Column("audit_findings", sa.JSON(), nullable=False),
        sa.Column("niche_title", sa.String(150), nullable=False),
        sa.Column("headline", sa.String(180), nullable=False),
        sa.Column("bio_sections", sa.JSON(), nullable=False),
        sa.Column("video_script", sa.Text(), nullable=False),
        sa.Column("recommended_price", sa.Numeric(6, 2), nullable=False),
        sa.Column("policy_check_passed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("policy_warnings", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("audit_score >= 0 AND audit_score <= 100", name="ck_profile_draft_audit_score"),
    )
    op.create_index("ix_profile_drafts_tutor_profile_id", "profile_drafts", ["tutor_profile_id"])

    op.create_table(
        "subscriptions",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("agent_code", sa.String(40), nullable=False, server_default="preply_tutor"),
        sa.Column("plan_mode", sa.String(25), nullable=False),
        sa.Column("model_tier", sa.String(20), nullable=False, server_default="economic"),
        sa.Column("status", sa.String(20), nullable=False, server_default="active"),
        sa.Column("starts_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_subscriptions_user_agent", "subscriptions", ["user_id", "agent_code"])

    op.create_table(
        "module_entitlements",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("subscription_id", sa.String(36), sa.ForeignKey("subscriptions.id", ondelete="CASCADE"), nullable=False),
        sa.Column("agent_code", sa.String(40), nullable=False, server_default="preply_tutor"),
        sa.Column("module_code", sa.String(30), nullable=False),
        sa.Column("billing_cycle", sa.String(20), nullable=False),
        sa.Column("audio_engine", sa.String(25), nullable=False, server_default="none"),
        sa.Column("is_enabled", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("quota_unit", sa.String(20), nullable=False),
        sa.Column("quota_total", sa.Integer(), nullable=False),
        sa.Column("quota_remaining", sa.Integer(), nullable=False),
        sa.Column("resets_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("subscription_id", "module_code", name="uq_sub_module"),
        sa.CheckConstraint("quota_remaining >= 0", name="ck_quota_remaining_non_negative"),
    )
    op.create_index("idx_entitlements_user_agent_module", "module_entitlements", ["user_id", "agent_code", "module_code"])

    op.create_table(
        "usage_ledger",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("agent_code", sa.String(40), nullable=False, server_default="preply_tutor"),
        sa.Column("module_code", sa.String(30), nullable=False),
        sa.Column("arvan_model_id", sa.String(80), nullable=False),
        sa.Column("input_tokens", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("output_tokens", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("audio_seconds", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("estimated_cost_irr", sa.BigInteger(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("idx_usage_user_created", "usage_ledger", ["user_id", "created_at"])

    op.create_table(
        "students",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("agent_code", sa.String(40), nullable=False, server_default="preply_tutor"),
        sa.Column("display_name", sa.String(100), nullable=False),
        sa.Column("goal_summary", sa.Text(), nullable=True),
        sa.Column("cefr_level", sa.String(10), nullable=True),
        sa.Column("funnel_stage", sa.String(25), nullable=False, server_default="inquiry"),
        sa.Column("review_requested", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("idx_students_user_stage", "students", ["user_id", "funnel_stage"])

    op.create_table(
        "chat_interactions",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("student_id", sa.String(36), sa.ForeignKey("students.id", ondelete="SET NULL"), nullable=True),
        sa.Column("agent_code", sa.String(40), nullable=False, server_default="preply_tutor"),
        sa.Column("source_channel", sa.String(20), nullable=False),
        sa.Column("student_message", sa.Text(), nullable=False),
        sa.Column("suggested_replies", sa.JSON(), nullable=False),
        sa.Column("policy_blocked", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_chat_interactions_user_id", "chat_interactions", ["user_id"])

    op.create_table(
        "lessons",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("student_id", sa.String(36), sa.ForeignKey("students.id", ondelete="CASCADE"), nullable=False),
        sa.Column("lesson_type", sa.String(20), nullable=False, server_default="trial"),
        sa.Column("scheduled_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("duration_minutes", sa.Integer(), nullable=False, server_default="50"),
        sa.Column("trial_blueprint", sa.JSON(), nullable=True),
        sa.Column("status", sa.String(25), nullable=False, server_default="scheduled"),
        sa.Column("audio_engine_used", sa.String(25), nullable=False, server_default="none"),
        sa.Column("live_audio_secs", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("idx_lessons_user_sched", "lessons", ["user_id", "scheduled_at"])

    op.create_table(
        "lesson_summaries",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("lesson_id", sa.String(36), sa.ForeignKey("lessons.id", ondelete="CASCADE"), unique=True, nullable=False),
        sa.Column("vocabulary_list", sa.JSON(), nullable=False),
        sa.Column("grammar_fixes", sa.JSON(), nullable=False),
        sa.Column("homework_plan", sa.Text(), nullable=False),
        sa.Column("followup_message", sa.Text(), nullable=False),
        sa.Column("sent_within_24h", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "student_memories",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("student_id", sa.String(36), sa.ForeignKey("students.id", ondelete="CASCADE"), nullable=False),
        sa.Column("memory_text", sa.Text(), nullable=False),
        sa.Column("embedding_json", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_student_memories_user_student", "student_memories", ["user_id", "student_id"])
    if is_pg and has_pgvector:
        op.execute("ALTER TABLE student_memories ADD COLUMN embedding vector(1024)")
        op.execute(
            "CREATE INDEX idx_student_memories_hnsw ON student_memories "
            "USING hnsw (embedding vector_cosine_ops)"
        )


def downgrade() -> None:
    for table in [
        "student_memories",
        "lesson_summaries",
        "lessons",
        "chat_interactions",
        "students",
        "usage_ledger",
        "module_entitlements",
        "subscriptions",
        "profile_drafts",
        "market_benchmarks",
        "tutor_profiles",
        "user_channels",
        "users",
    ]:
        op.drop_table(table)
