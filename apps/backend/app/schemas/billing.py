from datetime import datetime
from pydantic import BaseModel, Field


class CatalogSKUOut(BaseModel):
    sku: str
    title_fa: str
    layer: str
    description_fa: str
    price_toman: int
    price_irr: int
    price_usd: float
    tokens_granted: int = 0
    badge_fa: str | None = None


class CatalogResponse(BaseModel):
    agent_code: str
    model_tier: str
    eligible_for_72h_mod1_bonus: bool
    bonus_message_fa: str
    items: list[CatalogSKUOut]


class CheckoutRequest(BaseModel):
    skus: list[str] = Field(..., min_length=1)
    model_tier: str = Field(default="economic", pattern="^(economic|strong)$")
    currency: str = Field(default="IRR", pattern="^(IRR|USD)$")
    gateway: str = Field(default="zarinpal", pattern="^(zarinpal|sandbox|stripe)$")
    agent_code: str = Field(default="preply_tutor")


class CheckoutResponse(BaseModel):
    transaction_id: str
    authority: str
    gateway: str
    currency: str
    amount: int
    bonus_mod1_unlocked: bool
    payment_url: str


class VerifyPaymentRequest(BaseModel):
    authority: str = Field(..., min_length=4, max_length=128)


class TransactionOut(BaseModel):
    id: str
    authority: str
    ref_id: str | None
    gateway: str
    currency: str
    amount: int
    model_tier: str
    items_json: list[str]
    status: str
    bonus_mod1_unlocked: bool
    created_at: datetime
    paid_at: datetime | None


class AdminModelCostRow(BaseModel):
    arvan_model_id: str
    calls_count: int
    total_input_tokens: int
    total_output_tokens: int
    total_audio_seconds: int
    total_cost_irr: int
    total_cost_toman: int


class AdminUsageSummaryOut(BaseModel):
    total_users: int
    paid_transactions_count: int
    total_revenue_irr: int
    total_revenue_toman: int
    total_arvan_cost_irr: int
    total_arvan_cost_toman: int
    estimated_gross_margin_pct: float
    breakdown_by_model: list[AdminModelCostRow]
