from dataclasses import dataclass
from enum import Enum
import io
import logging
import math
from typing import Any

from fastapi import HTTPException, status
from openai import APIConnectionError, APIStatusError, APITimeoutError, AsyncOpenAI
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.entities import UsageLedger, User

logger = logging.getLogger(__name__)


class ModelTask(str, Enum):
    STRATEGY = "strategy"          # Module 1 profile/competitor/video
    FAST_CHAT = "fast_chat"        # Module 2 chat & Telegram drafts
    CRM_PLAN = "crm_plan"          # Module 3 Trial blueprint & 24h study plan
    LIVE_CARD = "live_card"        # Module 4 live whisper micro-cards
    EMBEDDING = "embedding"        # Student semantic memory (Bge-m3, 1024-dim)
    STT = "stt"                    # Live audio speech-to-text (Whisper-1)


# Confirmed ArvanCloud Model Bazaar rates (Iranian Rials per 1M tokens, or per minute for STT)
ARVAN_RATES_IRR: dict[str, tuple[int, int]] = {
    "DeepSeek-V4.1-Flash": (936_000, 3_744_000),
    "DeepSeek-V4-Flash": (450_000, 900_000),
    "DeepSeek-V4-Pro": (5_570_000, 11_140_000),
    "GPT-5-Nano": (160_000, 1_280_000),
    "GPT-6-Luna": (312_000, 1_560_000),
    "Claude-Haiku-5.5": (312_000, 1_560_000),
    "Claude-Sonnet-5.5": (6_240_000, 31_200_000),
    "Gemini-2.5-Pro": (4_000_000, 32_000_000),
    "Gemini-2.5-Flash-lite": (320_000, 1_280_000),
    "Bge-m3": (40_000, 0),
}
# Conservative fallback rate for any newly added custom ArvanCloud model so we NEVER charge 0
DEFAULT_UNKNOWN_MODEL_RATE_IRR = (3_000_000, 15_000_000)
WHISPER_1_IRR_PER_MIN = 21_000

# Veloa Internal Token Unit Economics (Zero-Loss 50% Gross Margin Lock):
# 1 Veloa Token = 100 Toman retail = 50 Toman (500 IRR) real ArvanCloud cost basis.
VELOA_TOKEN_COST_IRR = 500
VELOA_TOKEN_RETAIL_TOMAN = 100


def compute_veloa_tokens(cost_irr: int) -> int:
    """Converts real ArvanCloud cost (IRR) into internal Veloa Tokens with 50% gross margin lock."""
    if cost_irr <= 0:
        return 1
    return max(1, math.ceil(cost_irr / VELOA_TOKEN_COST_IRR))


@dataclass(frozen=True)
class LLMResult:
    content: str
    model_id: str
    input_tokens: int
    output_tokens: int
    estimated_cost_irr: int
    veloa_tokens_charged: int = 0
    is_mock: bool = False


def estimate_cost_irr(
    model_id: str,
    input_tokens: int = 0,
    output_tokens: int = 0,
    audio_seconds: int = 0,
) -> int:
    if model_id == "Whisper-1" and audio_seconds > 0:
        return int(round((audio_seconds / 60.0) * WHISPER_1_IRR_PER_MIN))
    in_rate, out_rate = ARVAN_RATES_IRR.get(model_id, DEFAULT_UNKNOWN_MODEL_RATE_IRR)
    cost = (input_tokens / 1_000_000.0) * in_rate + (output_tokens / 1_000_000.0) * out_rate
    return int(round(cost))


class ArvanCloudRouter:
    """
    Unified OpenAI-compatible router for ArvanCloud AI Gateway.
    - Dynamically routes Economic vs Strong tiers with automatic multi-model failover.
    - Enforces zero-loss pre-flight Veloa Token balance floor and exact post-call deduction.
    - Audits exact Rial cost & Veloa Tokens charged in `usage_ledger`.
    """

    def __init__(self) -> None:
        self._client: AsyncOpenAI | None = None
        self._client_sig: tuple[str, str, str] | None = None

    @property
    def settings(self):
        return get_settings()

    def resolve_model(self, task: ModelTask, model_tier: str = "economic") -> str:
        tier = model_tier.lower()
        if task == ModelTask.EMBEDDING:
            return self.settings.MODEL_EMBEDDING
        if task == ModelTask.STT:
            return self.settings.MODEL_STT

        if tier == "strong":
            mapping = {
                ModelTask.STRATEGY: self.settings.MODEL_STRONG_STRATEGY,
                ModelTask.FAST_CHAT: self.settings.MODEL_STRONG_FAST,
                ModelTask.CRM_PLAN: self.settings.MODEL_STRONG_CRM,
                ModelTask.LIVE_CARD: self.settings.MODEL_STRONG_FAST,
            }
        else:
            mapping = {
                ModelTask.STRATEGY: self.settings.MODEL_ECON_STRATEGY,
                ModelTask.FAST_CHAT: self.settings.MODEL_ECON_FAST,
                ModelTask.CRM_PLAN: self.settings.MODEL_ECON_CRM,
                ModelTask.LIVE_CARD: self.settings.MODEL_ECON_FAST,
            }
        return mapping[task]

    def resolve_fallback_chain(self, task: ModelTask, model_tier: str = "economic") -> list[str]:
        primary = self.resolve_model(task=task, model_tier=model_tier)
        if model_tier.lower() == "strong":
            backups = [
                self.settings.MODEL_STRONG_STRATEGY,
                "Claude-Sonnet-5.5",
                "Claude-Haiku-5.5",
                "GPT-6-Luna",
                "Gemini-2.5-Flash-lite",
            ]
        else:
            backups = [
                self.settings.MODEL_ECON_FAST,
                "Gemini-2.5-Flash-lite",
                "GPT-6-Luna",
                "Claude-Haiku-5.5",
                "DeepSeek-V4.1-Flash",
            ]
        chain: list[str] = []
        for m in [primary, *backups]:
            if m and m not in chain:
                chain.append(m)
        return chain

    def _min_tokens_required(self, task: ModelTask, model_tier: str) -> int:
        if task == ModelTask.STT:
            return 20
        if task == ModelTask.EMBEDDING:
            return 1
        if model_tier.lower() == "strong":
            if task in (ModelTask.STRATEGY, ModelTask.CRM_PLAN):
                return 40
            return 4
        return 2

    async def _ensure_preflight_balance(
        self,
        db: AsyncSession,
        user_id: str,
        task: ModelTask,
        model_tier: str,
    ) -> User | None:
        user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
        if user is None:
            return None
        min_req = self._min_tokens_required(task, model_tier)
        if user.token_balance < min_req:
            if model_tier.lower() == "strong" and user.token_balance >= 2:
                raise HTTPException(
                    status_code=status.HTTP_402_PAYMENT_REQUIRED,
                    detail=(
                        f"موجودی توکن شما ({user.token_balance} توکن) برای اجرای مدل قوی کافی نیست "
                        f"(حداقل {min_req} توکن نیاز است). می‌توانید در نوار بالا به «حالت اقتصادی» سوییچ کنید "
                        f"یا کیف‌پول خود را شارژ نمایید."
                    ),
                )
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail=(
                    f"موجودی توکن ولوآ شما به پایان رسیده است ({user.token_balance} توکن باقی‌مانده). "
                    "برای ادامه استفاده، از بخش اشتراک و شارژ کیف‌پول، پلن ماهانه یا بسته توکن تهیه کنید."
                ),
            )
        return user

    def _get_client(self) -> AsyncOpenAI:
        s = self.settings
        sig = (s.ARVAN_BASE_URL, s.ARVAN_API_KEY, s.ARVAN_AUTH_PREFIX)
        if self._client is None or self._client_sig != sig:
            headers: dict[str, str] = {}
            if s.ARVAN_AUTH_PREFIX and s.ARVAN_API_KEY:
                headers["Authorization"] = f"{s.ARVAN_AUTH_PREFIX} {s.ARVAN_API_KEY}"
            self._client = AsyncOpenAI(
                api_key=s.ARVAN_API_KEY or "dry-run-key",
                base_url=s.ARVAN_BASE_URL,
                default_headers=headers or None,
                timeout=35.0,
            )
            self._client_sig = sig
        return self._client

    async def complete_chat(
        self,
        *,
        db: AsyncSession,
        user_id: str,
        agent_code: str,
        module_code: str,
        task: ModelTask,
        model_tier: str,
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.4,
        max_tokens: int = 800,
    ) -> LLMResult:
        user = await self._ensure_preflight_balance(db, user_id, task, model_tier)
        model_id = self.resolve_model(task=task, model_tier=model_tier)

        # Graceful dry-run when ARVAN_API_KEY is not configured yet in local dev/tests
        if not self.settings.ARVAN_API_KEY:
            mock_text = f"[DRY-RUN:{model_id}] Safe response generated for {module_code}."
            in_tok = max(10, len(system_prompt + user_prompt) // 4)
            out_tok = max(10, len(mock_text) // 4)
            cost_irr = estimate_cost_irr(model_id, in_tok, out_tok)
            charged = compute_veloa_tokens(cost_irr)
            await self._record_usage_and_deduct(
                db=db,
                user=user,
                user_id=user_id,
                agent_code=agent_code,
                module_code=module_code,
                model_id=model_id,
                input_tokens=in_tok,
                output_tokens=out_tok,
                cost_irr=cost_irr,
                veloa_tokens_charged=charged,
            )
            return LLMResult(
                content=mock_text,
                model_id=model_id,
                input_tokens=in_tok,
                output_tokens=out_tok,
                estimated_cost_irr=cost_irr,
                veloa_tokens_charged=charged,
                is_mock=True,
            )

        client = self._get_client()
        candidates = self.resolve_fallback_chain(task=task, model_tier=model_tier)
        last_error: Exception | None = None

        for candidate_model in candidates:
            try:
                response: Any = await client.chat.completions.create(
                    model=candidate_model,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    temperature=temperature,
                    max_tokens=max_tokens,
                )
                content = (response.choices[0].message.content or "").strip()
                if not content:
                    logger.warning(
                        "ArvanCloud model %s returned empty content for %s; failing over.",
                        candidate_model,
                        module_code,
                    )
                    continue

                in_tok = getattr(response.usage, "prompt_tokens", 0) or 0
                out_tok = getattr(response.usage, "completion_tokens", 0) or 0
                cost_irr = estimate_cost_irr(candidate_model, in_tok, out_tok)
                charged = compute_veloa_tokens(cost_irr)

                await self._record_usage_and_deduct(
                    db=db,
                    user=user,
                    user_id=user_id,
                    agent_code=agent_code,
                    module_code=module_code,
                    model_id=candidate_model,
                    input_tokens=in_tok,
                    output_tokens=out_tok,
                    cost_irr=cost_irr,
                    veloa_tokens_charged=charged,
                )
                return LLMResult(
                    content=content,
                    model_id=candidate_model,
                    input_tokens=in_tok,
                    output_tokens=out_tok,
                    estimated_cost_irr=cost_irr,
                    veloa_tokens_charged=charged,
                    is_mock=False,
                )
            except (APIStatusError, APITimeoutError, APIConnectionError) as exc:
                last_error = exc
                logger.warning(
                    "ArvanCloud model %s failed (%s) for %s; trying next fallback model.",
                    candidate_model,
                    str(exc)[:180],
                    module_code,
                )
                continue

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "در حال حاضر سرویس مدل هوش مصنوعی آروان‌کلاد به‌طور موقت پاسخ نداد. "
                "لطفاً چند ثانیه دیگر دوباره تلاش کنید."
            ),
        ) from last_error

    async def transcribe_ephemeral_audio(
        self,
        *,
        db: AsyncSession,
        user_id: str,
        agent_code: str,
        audio_bytes: bytes,
        duration_seconds: int,
        language: str | None = None,
        filename: str = "chunk.webm",
    ) -> tuple[str, int]:
        """
        Zero Audio Storage STT:
        Streams ephemeral in-memory bytes to ArvanCloud Whisper-1, deducts Veloa Tokens
        at 50% margin lock, logs exact IRR cost, and never stores raw audio.
        """
        user = await self._ensure_preflight_balance(db, user_id, ModelTask.STT, "strong")
        model_id = self.resolve_model(ModelTask.STT, "strong")
        billed_secs = max(1, duration_seconds)
        cost_irr = estimate_cost_irr(model_id, audio_seconds=billed_secs)
        charged = compute_veloa_tokens(cost_irr)

        if not self.settings.ARVAN_API_KEY:
            transcript = "[DRY-RUN-STT] Student practiced speaking sentence."
            await self._record_usage_and_deduct(
                db=db,
                user=user,
                user_id=user_id,
                agent_code=agent_code,
                module_code="mod_4_live_audio",
                model_id=model_id,
                audio_seconds=billed_secs,
                cost_irr=cost_irr,
                veloa_tokens_charged=charged,
            )
            return transcript, cost_irr

        client = self._get_client()
        buf = io.BytesIO(audio_bytes)
        buf.name = filename
        try:
            kwargs: dict[str, Any] = {"model": model_id, "file": buf}
            if language:
                kwargs["language"] = language[:2].lower()
            resp = await client.audio.transcriptions.create(**kwargs)
            transcript = getattr(resp, "text", "") or ""
        finally:
            buf.close()

        await self._record_usage_and_deduct(
            db=db,
            user=user,
            user_id=user_id,
            agent_code=agent_code,
            module_code="mod_4_live_audio",
            model_id=model_id,
            audio_seconds=billed_secs,
            cost_irr=cost_irr,
            veloa_tokens_charged=charged,
        )
        return transcript, cost_irr

    async def create_embedding(
        self,
        *,
        db: AsyncSession,
        user_id: str,
        agent_code: str,
        text: str,
    ) -> list[float]:
        """Generates a 1024-dim vector using ArvanCloud Bge-m3 (deterministic fallback in dry-run)."""
        model_id = self.resolve_model(ModelTask.EMBEDDING, "economic")
        in_tok = max(8, len(text) // 4)
        cost_irr = estimate_cost_irr(model_id, input_tokens=in_tok)

        if not self.settings.ARVAN_API_KEY:
            seed = sum(ord(ch) for ch in text) % 97 + 1
            raw = [math.sin((i + 1) * seed * 0.01) for i in range(1024)]
            norm = math.sqrt(sum(x * x for x in raw)) or 1.0
            vec = [round(x / norm, 6) for x in raw]
            await self._record_usage_and_deduct(
                db=db,
                user=None,
                user_id=user_id,
                agent_code=agent_code,
                module_code="mod_4_live_audio",
                model_id=model_id,
                input_tokens=in_tok,
                cost_irr=cost_irr,
                veloa_tokens_charged=0,
            )
            return vec

        client = self._get_client()
        resp = await client.embeddings.create(model=model_id, input=text)
        vec = list(resp.data[0].embedding)
        await self._record_usage_and_deduct(
            db=db,
            user=None,
            user_id=user_id,
            agent_code=agent_code,
            module_code="mod_4_live_audio",
            model_id=model_id,
            input_tokens=in_tok,
            cost_irr=cost_irr,
            veloa_tokens_charged=0,
        )
        return vec

    async def _record_usage_and_deduct(
        self,
        *,
        db: AsyncSession,
        user: User | None,
        user_id: str,
        agent_code: str,
        module_code: str,
        model_id: str,
        input_tokens: int = 0,
        output_tokens: int = 0,
        audio_seconds: int = 0,
        cost_irr: int = 0,
        veloa_tokens_charged: int = 0,
    ) -> None:
        if user is not None and veloa_tokens_charged > 0:
            user.token_balance = max(0, int(user.token_balance) - int(veloa_tokens_charged))

        entry = UsageLedger(
            user_id=user_id,
            agent_code=agent_code,
            module_code=module_code,
            arvan_model_id=model_id,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            audio_seconds=audio_seconds,
            estimated_cost_irr=cost_irr,
            veloa_tokens_charged=veloa_tokens_charged,
        )
        db.add(entry)
        await db.flush()
