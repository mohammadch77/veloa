import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import UsageLedger, User
from app.services.arvan_router import ArvanCloudRouter, ModelTask, estimate_cost_irr


def test_arvan_router_model_resolution() -> None:
    router = ArvanCloudRouter()
    assert router.resolve_model(ModelTask.STRATEGY, "economic") == "DeepSeek-V4.1-Flash"
    assert router.resolve_model(ModelTask.FAST_CHAT, "economic") == "GPT-5-Nano"
    assert router.resolve_model(ModelTask.CRM_PLAN, "economic") == "DeepSeek-V4-Flash"

    assert router.resolve_model(ModelTask.STRATEGY, "strong") == "Claude-Sonnet-5.5"
    assert router.resolve_model(ModelTask.FAST_CHAT, "strong") == "Claude-Haiku-5.5"
    assert router.resolve_model(ModelTask.CRM_PLAN, "strong") == "Gemini-2.5-Pro"

    assert router.resolve_model(ModelTask.EMBEDDING, "economic") == "Bge-m3"
    assert router.resolve_model(ModelTask.STT, "strong") == "Whisper-1"


def test_arvan_cost_estimation_matches_bazaar_rates() -> None:
    # Whisper-1: 21,000 IRR per minute
    assert estimate_cost_irr("Whisper-1", audio_seconds=60) == 21_000
    assert estimate_cost_irr("Whisper-1", audio_seconds=180) == 63_000

    # GPT-5-Nano: 160,000 in / 1,280,000 out per 1M tokens
    assert estimate_cost_irr("GPT-5-Nano", input_tokens=1_000_000, output_tokens=1_000_000) == 1_440_000

    # Claude-Sonnet-5.5: 6,240,000 in / 31,200,000 out per 1M tokens
    assert estimate_cost_irr("Claude-Sonnet-5.5", input_tokens=100_000, output_tokens=50_000) == 2_184_000


@pytest.mark.asyncio
async def test_dry_run_completion_logs_to_usage_ledger(db_session: AsyncSession) -> None:
    user = User(phone_e164="+989120001111", full_name="Sara")
    db_session.add(user)
    await db_session.flush()

    router = ArvanCloudRouter()
    result = await router.complete_chat(
        db=db_session,
        user_id=user.id,
        agent_code="preply_tutor",
        module_code="mod_2_chat",
        task=ModelTask.FAST_CHAT,
        model_tier="economic",
        system_prompt="You are a Preply tutor assistant.",
        user_prompt="Draft a warm reply.",
    )
    assert result.is_mock is True
    assert result.model_id == "GPT-5-Nano"

    rows = (await db_session.execute(select(UsageLedger).where(UsageLedger.user_id == user.id))).scalars().all()
    assert len(rows) == 1
    assert rows[0].arvan_model_id == "GPT-5-Nano"
    assert rows[0].agent_code == "preply_tutor"
