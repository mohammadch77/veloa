from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import PaymentTransaction, UsageLedger, User
from app.schemas.billing import (
    AdminModelCostRow,
    AdminUsageSummaryOut,
    CatalogResponse,
    CatalogSKUOut,
    CheckoutRequest,
    CheckoutResponse,
    TransactionOut,
    VerifyPaymentRequest,
)
from app.services.billing_service import (
    PREPLY_MODULAR_CATALOG,
    initiate_modular_checkout,
    is_eligible_for_72h_mod1_bonus,
    verify_and_fulfill_payment,
)

router = APIRouter(tags=["Billing & Admin Cost Ledger"])


@router.get("/billing/catalog", response_model=CatalogResponse)
async def get_billing_catalog(
    agent_code: str = Query(default="preply_tutor"),
    model_tier: str = Query(default="economic", pattern="^(economic|strong)$"),
    current_user: User = Depends(get_current_user),
) -> CatalogResponse:
    eligible_72h = is_eligible_for_72h_mod1_bonus(current_user)
    is_strong = model_tier == "strong"

    items: list[CatalogSKUOut] = []
    for sku in PREPLY_MODULAR_CATALOG.values():
        irr = sku.price_irr_strong if is_strong else sku.price_irr_economic
        usd_cents = sku.price_usd_cents_strong if is_strong else sku.price_usd_cents_econ
        items.append(
            CatalogSKUOut(
                sku=sku.sku,
                title_fa=sku.title_fa,
                layer=sku.layer,
                description_fa=sku.description_fa,
                price_toman=irr // 10,
                price_irr=irr,
                price_usd=round(usd_cents / 100.0, 2),
            )
        )

    return CatalogResponse(
        agent_code=agent_code,
        model_tier=model_tier,
        eligible_for_72h_mod1_bonus=eligible_72h,
        bonus_message_fa=(
            "هدیه ۷۲ ساعت اول فعال است: با خرید بسته رشد ماهانه (ماژول ۲+۳)، کل ماژول ۱ به‌صورت رایگان باز می‌شود!"
            if eligible_72h
            else "ماژول‌های مورد نیازتان را به‌صورت یک‌باره، ماهانه یا بسته ساعتی انتخاب کنید."
        ),
        items=items,
    )


@router.post("/billing/checkout", response_model=CheckoutResponse)
async def create_checkout(
    payload: CheckoutRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> CheckoutResponse:
    tx, pay_url = await initiate_modular_checkout(
        db=db,
        user=current_user,
        skus=payload.skus,
        model_tier=payload.model_tier,
        currency=payload.currency,
        gateway_preference=payload.gateway,
        agent_code=payload.agent_code,
    )
    await db.commit()
    return CheckoutResponse(
        transaction_id=tx.id,
        authority=tx.authority,
        gateway=tx.gateway,
        currency=tx.currency,
        amount=tx.amount,
        bonus_mod1_unlocked=tx.bonus_mod1_unlocked,
        payment_url=pay_url,
    )


@router.post("/billing/verify", response_model=TransactionOut)
async def verify_checkout(
    payload: VerifyPaymentRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> TransactionOut:
    tx = await verify_and_fulfill_payment(db=db, user=current_user, authority=payload.authority)
    await db.commit()
    return TransactionOut(
        id=tx.id,
        authority=tx.authority,
        ref_id=tx.ref_id,
        gateway=tx.gateway,
        currency=tx.currency,
        amount=tx.amount,
        model_tier=tx.model_tier,
        items_json=tx.items_json,
        status=tx.status,
        bonus_mod1_unlocked=tx.bonus_mod1_unlocked,
        created_at=tx.created_at,
        paid_at=tx.paid_at,
    )


@router.get("/billing/transactions", response_model=list[TransactionOut])
async def list_transactions(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[TransactionOut]:
    rows = (
        await db.execute(
            select(PaymentTransaction)
            .where(PaymentTransaction.user_id == current_user.id)
            .order_by(PaymentTransaction.created_at.desc())
        )
    ).scalars().all()
    return [
        TransactionOut(
            id=tx.id,
            authority=tx.authority,
            ref_id=tx.ref_id,
            gateway=tx.gateway,
            currency=tx.currency,
            amount=tx.amount,
            model_tier=tx.model_tier,
            items_json=tx.items_json,
            status=tx.status,
            bonus_mod1_unlocked=tx.bonus_mod1_unlocked,
            created_at=tx.created_at,
            paid_at=tx.paid_at,
        )
        for tx in rows
    ]


@router.get("/admin/usage-summary", response_model=AdminUsageSummaryOut)
async def admin_usage_summary(
    x_admin_key: str | None = Header(default=None),
    db: AsyncSession = Depends(get_db),
) -> AdminUsageSummaryOut:
    settings = get_settings()
    if not x_admin_key or x_admin_key != settings.ADMIN_API_KEY:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid admin API key")

    total_users = (await db.execute(select(func.count(User.id)))).scalar_one() or 0

    paid_count = (
        await db.execute(
            select(func.count(PaymentTransaction.id)).where(PaymentTransaction.status == "paid")
        )
    ).scalar_one() or 0

    total_rev_irr = (
        await db.execute(
            select(func.coalesce(func.sum(PaymentTransaction.amount), 0)).where(
                PaymentTransaction.status == "paid",
                PaymentTransaction.currency == "IRR",
            )
        )
    ).scalar_one() or 0

    grouped = (
        await db.execute(
            select(
                UsageLedger.arvan_model_id,
                func.count(UsageLedger.id),
                func.coalesce(func.sum(UsageLedger.input_tokens), 0),
                func.coalesce(func.sum(UsageLedger.output_tokens), 0),
                func.coalesce(func.sum(UsageLedger.audio_seconds), 0),
                func.coalesce(func.sum(UsageLedger.estimated_cost_irr), 0),
            ).group_by(UsageLedger.arvan_model_id)
        )
    ).all()

    breakdown: list[AdminModelCostRow] = []
    total_cost_irr = 0
    for model_id, calls, in_tok, out_tok, audio_sec, cost_irr in grouped:
        c_irr = int(cost_irr)
        total_cost_irr += c_irr
        breakdown.append(
            AdminModelCostRow(
                arvan_model_id=model_id,
                calls_count=int(calls),
                total_input_tokens=int(in_tok),
                total_output_tokens=int(out_tok),
                total_audio_seconds=int(audio_sec),
                total_cost_irr=c_irr,
                total_cost_toman=c_irr // 10,
            )
        )

    margin_pct = (
        round(((total_rev_irr - total_cost_irr) / total_rev_irr) * 100.0, 1)
        if total_rev_irr > 0
        else 0.0
    )

    return AdminUsageSummaryOut(
        total_users=int(total_users),
        paid_transactions_count=int(paid_count),
        total_revenue_irr=int(total_rev_irr),
        total_revenue_toman=int(total_rev_irr) // 10,
        total_arvan_cost_irr=total_cost_irr,
        total_arvan_cost_toman=total_cost_irr // 10,
        estimated_gross_margin_pct=margin_pct,
        breakdown_by_model=breakdown,
    )
