"""Add payment_transactions table for 3-layer modular billing.

Revision ID: 0002_payment_transactions
Revises: 0001_initial_veloa
Create Date: 2026-12-03
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_payment_transactions"
down_revision: Union[str, None] = "0001_initial_veloa"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "payment_transactions",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("agent_code", sa.String(40), nullable=False, server_default="preply_tutor"),
        sa.Column("gateway", sa.String(20), nullable=False, server_default="sandbox"),
        sa.Column("currency", sa.String(10), nullable=False, server_default="IRR"),
        sa.Column("amount", sa.BigInteger(), nullable=False),
        sa.Column("model_tier", sa.String(20), nullable=False, server_default="economic"),
        sa.Column("items_json", sa.JSON(), nullable=False),
        sa.Column("authority", sa.String(128), unique=True, nullable=False),
        sa.Column("ref_id", sa.String(128), nullable=True),
        sa.Column("status", sa.String(20), nullable=False, server_default="pending"),
        sa.Column("bonus_mod1_unlocked", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("paid_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("idx_payments_user_status", "payment_transactions", ["user_id", "status"])


def downgrade() -> None:
    op.drop_table("payment_transactions")
