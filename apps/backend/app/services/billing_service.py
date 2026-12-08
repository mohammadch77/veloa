from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.entities import (
    ModuleEntitlement,
    PaymentTransaction,
    ProfileDraft,
    Subscription,
    TutorProfile,
    User,
)
from app.services.payment_gateway import resolve_payment_gateway


@dataclass(frozen=True)
class ModularSKU:
    sku: str
    title_fa: str
    layer: str                # subscription | token_topup | one_time | monthly | metered_pack
    description_fa: str
    price_irr_economic: int   # Iranian Rials (10 IRR = 1 Toman)
    price_irr_strong: int
    price_usd_cents_econ: int
    price_usd_cents_strong: int
    tokens_granted: int
    duration_days: int
    badge_fa: str | None = None
    grants: tuple[dict[str, object], ...] = ()


def _all_four_module_grants(duration_days: int) -> tuple[dict[str, object], ...]:
    return (
        {
            "module_code": "mod_1_profile",
            "billing_cycle": "monthly",
            "audio_engine": "none",
            "quota_unit": "runs",
            "quota_total": 100,
            "duration_days": duration_days,
        },
        {
            "module_code": "mod_2_chat",
            "billing_cycle": "monthly",
            "audio_engine": "none",
            "quota_unit": "messages",
            "quota_total": 1000,
            "duration_days": duration_days,
        },
        {
            "module_code": "mod_3_crm",
            "billing_cycle": "monthly",
            "audio_engine": "none",
            "quota_unit": "runs",
            "quota_total": 200,
            "duration_days": duration_days,
        },
        {
            "module_code": "mod_4_live_audio",
            "billing_cycle": "monthly",
            "audio_engine": "whisper_1",
            "quota_unit": "seconds",
            "quota_total": 36000,
            "duration_days": duration_days,
        },
    )


# Primary Hybrid Catalog: 3 Monthly All-Access Subscriptions + 3 No-Expiry Token Top-Ups
# Unit Economics Lock: 1 Veloa Token = 100 Toman retail = 50 Toman (500 IRR) real ArvanCloud cost => >=47-50% gross margin
PRIMARY_WALLET_CATALOG: dict[str, ModularSKU] = {
    "sub_starter": ModularSKU(
        sku="sub_starter",
        title_fa="پلن استارتر (Starter)",
        layer="subscription",
        badge_fa="شروع هوشمند",
        description_fa="دسترسی کامل به هر ۴ ماژول + سوییچ آزاد بین مدل اقتصادی و قوی + ۳٬۰۰۰ توکن ولوآ (معادل حدود ۳۳۰ کار اقتصادی یا ۱۸ تولید پروفایل با قوی‌ترین مدل).",
        price_irr_economic=2_990_000,   # 299,000 Toman
        price_irr_strong=2_990_000,
        price_usd_cents_econ=900,
        price_usd_cents_strong=900,
        tokens_granted=3_000,
        duration_days=30,
        grants=_all_four_module_grants(30),
    ),
    "sub_pro": ModularSKU(
        sku="sub_pro",
        title_fa="پلن حرفه‌ای (Pro)",
        layer="subscription",
        badge_fa="پرفروش‌ترین",
        description_fa="دسترسی کامل به هر ۴ ماژول + سوییچ آزاد اقتصادی و قوی (Claude-Sonnet-5.5) + ۶٬۲۰۰ توکن ولوآ + پشتیبانی اولویت‌دار.",
        price_irr_economic=5_990_000,   # 599,000 Toman
        price_irr_strong=5_990_000,
        price_usd_cents_econ=1700,
        price_usd_cents_strong=1700,
        tokens_granted=6_200,
        duration_days=30,
        grants=_all_four_module_grants(30),
    ),
    "sub_master": ModularSKU(
        sku="sub_master",
        title_fa="پلن مستر (Super Tutor)",
        layer="subscription",
        badge_fa="حرفه‌ای‌ترین",
        description_fa="دسترسی کامل به هر ۴ ماژول + همیار صوتی زنده Whisper-1 + سوییچ آزاد مدل‌ها + ۱۲٬۵۰۰ توکن ولوآ مخصوص مدرسان پرشاگرد.",
        price_irr_economic=11_900_000,  # 1,190,000 Toman
        price_irr_strong=11_900_000,
        price_usd_cents_econ=3200,
        price_usd_cents_strong=3200,
        tokens_granted=12_500,
        duration_days=30,
        grants=_all_four_module_grants(30),
    ),
    "topup_1000": ModularSKU(
        sku="topup_1000",
        title_fa="شارژ ۱٬۰۰۰ توکن ولوآ",
        layer="token_topup",
        badge_fa="شارژ سریع",
        description_fa="افزودن فوری ۱٬۰۰۰ توکن به کیف‌پول (بدون تاریخ انقضا) — قابل مصرف روی تمام ماژول‌ها و هر دو حالت اقتصادی و قوی.",
        price_irr_economic=1_100_000,   # 110,000 Toman
        price_irr_strong=1_100_000,
        price_usd_cents_econ=400,
        price_usd_cents_strong=400,
        tokens_granted=1_000,
        duration_days=365,
        grants=(),
    ),
    "topup_3000": ModularSKU(
        sku="topup_3000",
        title_fa="شارژ ۳٬۰۰۰ توکن ولوآ",
        layer="token_topup",
        badge_fa="به‌صرفه",
        description_fa="افزودن فوری ۳٬۰۰۰ توکن به کیف‌پول (بدون تاریخ انقضا) — مناسب تکمیل مصرف میانه ماه و استفاده از مدل قوی.",
        price_irr_economic=2_990_000,   # 299,000 Toman
        price_irr_strong=2_990_000,
        price_usd_cents_econ=900,
        price_usd_cents_strong=900,
        tokens_granted=3_000,
        duration_days=365,
        grants=(),
    ),
    "topup_8000": ModularSKU(
        sku="topup_8000",
        title_fa="شارژ ۸٬۰۰۰ توکن ولوآ",
        layer="token_topup",
        badge_fa="تخفیف ویژه",
        description_fa="افزودن فوری ۸٬۰۰۰ توکن به کیف‌پول (بدون تاریخ انقضا) با بهترین نرخ هر توکن برای مدرسان پرکار.",
        price_irr_economic=7_600_000,   # 760,000 Toman
        price_irr_strong=7_600_000,
        price_usd_cents_econ=2200,
        price_usd_cents_strong=2200,
        tokens_granted=8_000,
        duration_days=365,
        grants=(),
    ),
}

# Keep legacy SKUs in full lookup map so historical orders & older checkout callers remain 100% compatible
_LEGACY_SKUS: dict[str, ModularSKU] = {
    "mod_1_launch": ModularSKU(
        sku="mod_1_launch",
        title_fa="ماژول ۱ — پکیج راه‌اندازی پروفایل (+ ۲٬۰۰۰ توکن)",
        layer="one_time",
        description_fa="دسترسی ماژول ۱ + ۲٬۰۰۰ توکن ولوآ.",
        price_irr_economic=1_900_000,
        price_irr_strong=3_900_000,
        price_usd_cents_econ=1200,
        price_usd_cents_strong=1900,
        tokens_granted=2_000,
        duration_days=90,
        grants=_all_four_module_grants(90),
    ),
    "mod_2_monthly": ModularSKU(
        sku="mod_2_monthly",
        title_fa="ماژول ۲ — پاسخ‌ساز چت ایمن (+ ۲٬۴۰۰ توکن)",
        layer="monthly",
        description_fa="دسترسی ماژول ۲ + ۲٬۴۰۰ توکن ولوآ.",
        price_irr_economic=2_400_000,
        price_irr_strong=3_900_000,
        price_usd_cents_econ=900,
        price_usd_cents_strong=1500,
        tokens_granted=2_400,
        duration_days=30,
        grants=_all_four_module_grants(30),
    ),
    "mod_3_monthly": ModularSKU(
        sku="mod_3_monthly",
        title_fa="ماژول ۳ — Trial و CRM (+ ۲٬۴۰۰ توکن)",
        layer="monthly",
        description_fa="دسترسی ماژول ۳ + ۲٬۴۰۰ توکن ولوآ.",
        price_irr_economic=2_400_000,
        price_irr_strong=4_500_000,
        price_usd_cents_econ=900,
        price_usd_cents_strong=1600,
        tokens_granted=2_400,
        duration_days=30,
        grants=_all_four_module_grants(30),
    ),
    "bundle_2_3_monthly": ModularSKU(
        sku="bundle_2_3_monthly",
        title_fa="بسته رشد ماهانه (+ ۳٬۸۰۰ توکن)",
        layer="monthly",
        description_fa="دسترسی کامل + ۳٬۸۰۰ توکن ولوآ.",
        price_irr_economic=3_800_000,
        price_irr_strong=6_700_000,
        price_usd_cents_econ=1500,
        price_usd_cents_strong=2500,
        tokens_granted=3_800,
        duration_days=30,
        grants=_all_four_module_grants(30),
    ),
    "mod_4_pack_5h": ModularSKU(
        sku="mod_4_pack_5h",
        title_fa="بسته همیار صوتی ۵ ساعته (+ ۷٬۰۰۰ توکن)",
        layer="metered_pack",
        description_fa="۷٬۰۰۰ توکن برای همیار صوتی و تمام ماژول‌ها.",
        price_irr_economic=6_900_000,
        price_irr_strong=7_500_000,
        price_usd_cents_econ=1500,
        price_usd_cents_strong=1900,
        tokens_granted=7_000,
        duration_days=60,
        grants=_all_four_module_grants(60),
    ),
    "mod_4_pack_10h": ModularSKU(
        sku="mod_4_pack_10h",
        title_fa="بسته همیار صوتی ۱۰ ساعته (+ ۱۳٬۰۰۰ توکن)",
        layer="metered_pack",
        description_fa="۱۳٬۰۰۰ توکن برای همیار صوتی و تمام ماژول‌ها.",
        price_irr_economic=12_900_000,
        price_irr_strong=13_900_000,
        price_usd_cents_econ=2700,
        price_usd_cents_strong=3200,
        tokens_granted=13_000,
        duration_days=60,
        grants=_all_four_module_grants(60),
    ),
}

PREPLY_MODULAR_CATALOG: dict[str, ModularSKU] = {
    **PRIMARY_WALLET_CATALOG,
    **_LEGACY_SKUS,
}


def is_eligible_for_72h_mod1_bonus(user: User) -> bool:
    created = user.created_at
    if created.tzinfo is None:
        created = created.replace(tzinfo=timezone.utc)
    return (datetime.now(timezone.utc) - created) <= timedelta(hours=72)


def _sku_price(item: ModularSKU, model_tier: str, currency: str) -> int:
    is_strong = model_tier == "strong"
    if currency == "USD":
        return item.price_usd_cents_strong if is_strong else item.price_usd_cents_econ
    return item.price_irr_strong if is_strong else item.price_irr_economic


async def initiate_modular_checkout(
    db: AsyncSession,
    user: User,
    *,
    skus: list[str],
    model_tier: str = "economic",
    currency: str = "IRR",
    gateway_preference: str = "zarinpal",
    agent_code: str = "preply_tutor",
) -> tuple[PaymentTransaction, str]:
    if not skus:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="لطفاً حداقل یک پلن یا بسته توکن انتخاب کنید.")

    unique_skus = list(dict.fromkeys(skus))
    for s in unique_skus:
        if s not in PREPLY_MODULAR_CATALOG:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"کد بسته نامعتبر است: {s}")

    total_amount = sum(_sku_price(PREPLY_MODULAR_CATALOG[s], model_tier, currency) for s in unique_skus)

    settings = get_settings()
    gateway = resolve_payment_gateway(gateway_preference)
    callback_url = f"{settings.FRONTEND_BASE_URL}/app/preply/billing?verify=1"

    init_res = await gateway.initiate(
        amount=total_amount,
        currency=currency,
        description=f"Veloa ({agent_code}) — {', '.join(unique_skus)}",
        callback_url=callback_url,
    )

    tx = PaymentTransaction(
        user_id=user.id,
        agent_code=agent_code,
        gateway=init_res.gateway_name,
        currency=currency,
        amount=total_amount,
        model_tier=model_tier,
        items_json=unique_skus,
        authority=init_res.authority,
        status="pending",
        bonus_mod1_unlocked=False,
    )
    db.add(tx)
    await db.flush()
    return tx, init_res.payment_url


async def fulfill_paid_transaction(
    db: AsyncSession,
    user: User,
    tx: PaymentTransaction,
) -> int:
    """
    Credits Veloa Tokens to `user.token_balance`, activates dual-tier 4-module access
    for subscription SKUs, and unlocks all existing profile drafts.
    Returns total Veloa Tokens credited.
    """
    now = datetime.now(timezone.utc)
    total_tokens_credited = 0
    has_subscription_sku = False
    max_sub_days = 30

    for sku_code in list(tx.items_json or []):
        sku = PREPLY_MODULAR_CATALOG.get(sku_code)
        if not sku:
            continue
        total_tokens_credited += sku.tokens_granted
        if sku.layer != "token_topup":
            has_subscription_sku = True
            max_sub_days = max(max_sub_days, sku.duration_days)

    if total_tokens_credited > 0:
        user.token_balance = int(user.token_balance or 0) + total_tokens_credited

    if has_subscription_sku or total_tokens_credited > 0:
        # Ensure active dual-tier all-modules subscription record exists
        sub_days = max_sub_days if has_subscription_sku else 30
        sub = Subscription(
            user_id=user.id,
            agent_code=tx.agent_code,
            plan_mode="dual_tier_all",
            model_tier=user.preferred_model_tier or "economic",
            status="active",
            starts_at=now,
            expires_at=now + timedelta(days=sub_days),
        )
        db.add(sub)
        await db.flush()

        for g in _all_four_module_grants(sub_days):
            db.add(
                ModuleEntitlement(
                    user_id=user.id,
                    subscription_id=sub.id,
                    agent_code=tx.agent_code,
                    module_code=str(g["module_code"]),
                    billing_cycle=str(g["billing_cycle"]),
                    audio_engine=str(g["audio_engine"]),
                    is_enabled=True,
                    quota_unit=str(g["quota_unit"]),
                    quota_total=int(g["quota_total"]),
                    quota_remaining=int(g["quota_total"]),
                    resets_at=now + timedelta(days=sub_days),
                )
            )

        prof = (await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))).scalar_one_or_none()
        if prof is not None:
            drafts = (
                await db.execute(select(ProfileDraft).where(ProfileDraft.tutor_profile_id == prof.id))
            ).scalars().all()
            for d in drafts:
                d.access_level = "full_unlocked"

    await db.flush()
    return total_tokens_credited


async def verify_and_fulfill_payment(
    db: AsyncSession,
    user: User,
    authority: str,
) -> PaymentTransaction:
    tx = (
        await db.execute(
            select(PaymentTransaction).where(
                PaymentTransaction.authority == authority,
                PaymentTransaction.user_id == user.id,
            )
        )
    ).scalar_one_or_none()

    if tx is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="سفارش پرداخت یافت نشد.")

    if tx.status == "paid":
        return tx

    gateway = resolve_payment_gateway(tx.gateway)
    v_res = await gateway.verify(authority=tx.authority, amount=tx.amount)
    if not v_res.verified:
        tx.status = "failed"
        await db.flush()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=v_res.message)

    tx.status = "paid"
    tx.ref_id = v_res.ref_id
    tx.paid_at = datetime.now(timezone.utc)

    await fulfill_paid_transaction(db=db, user=user, tx=tx)
    return tx
