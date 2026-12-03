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
    layer: str                # one_time | monthly | metered_pack
    description_fa: str
    price_irr_economic: int   # Iranian Rials (10 IRR = 1 Toman)
    price_irr_strong: int
    price_usd_cents_econ: int
    price_usd_cents_strong: int
    grants: tuple[dict[str, object], ...]


PREPLY_MODULAR_CATALOG: dict[str, ModularSKU] = {
    "mod_1_launch": ModularSKU(
        sku="mod_1_launch",
        title_fa="ماژول ۱ — پکیج راه‌اندازی یک‌باره پروفایل و ویدیو",
        layer="one_time",
        description_fa="بازگشایی کامل ۴ بخش بیوگرافی، اسکریپت ویدیو + تله‌پرامپتر افقی، نقشه تقویم و ۳ بازسازی کامل (اعتبار ۹۰ روزه).",
        price_irr_economic=1_900_000,   # 190,000 Toman
        price_irr_strong=3_900_000,     # 390,000 Toman
        price_usd_cents_econ=1200,      # $12
        price_usd_cents_strong=1900,    # $19
        grants=(
            {
                "module_code": "mod_1_profile",
                "billing_cycle": "one_time",
                "audio_engine": "none",
                "quota_unit": "runs",
                "quota_total": 3,
                "duration_days": 90,
            },
        ),
    ),
    "mod_2_monthly": ModularSKU(
        sku="mod_2_monthly",
        title_fa="ماژول ۲ — پاسخ‌ساز ایمن چت، اکستنشن کروم و بات تلگرام",
        layer="monthly",
        description_fa="۳۰۰ پاسخ ایمن ماهانه در اکستنشن و تلگرام + سپر قوانین Preply + ایده‌های هفتگی جذب ترافیک بیرونی.",
        price_irr_economic=2_400_000,   # 240,000 Toman
        price_irr_strong=3_900_000,     # 390,000 Toman
        price_usd_cents_econ=900,       # $9/mo
        price_usd_cents_strong=1500,    # $15/mo
        grants=(
            {
                "module_code": "mod_2_chat",
                "billing_cycle": "monthly",
                "audio_engine": "none",
                "quota_unit": "messages",
                "quota_total": 300,
                "duration_days": 30,
            },
        ),
    ),
    "mod_3_monthly": ModularSKU(
        sku="mod_3_monthly",
        title_fa="ماژول ۳ — تبدیل Trial، CRM شاگردها و ردیاب Super Tutor",
        layer="monthly",
        description_fa="۴۰ سناریوی جلسه Trial و برنامه مطالعاتی ۲۴ ساعته در ماه + ردیاب زنده نشان Super Tutor.",
        price_irr_economic=2_400_000,   # 240,000 Toman
        price_irr_strong=4_500_000,     # 450,000 Toman
        price_usd_cents_econ=900,       # $9/mo
        price_usd_cents_strong=1600,    # $16/mo
        grants=(
            {
                "module_code": "mod_3_crm",
                "billing_cycle": "monthly",
                "audio_engine": "none",
                "quota_unit": "runs",
                "quota_total": 40,
                "duration_days": 30,
            },
        ),
    ),
    "bundle_2_3_monthly": ModularSKU(
        sku="bundle_2_3_monthly",
        title_fa="بسته رشد ماهانه (ماژول ۲ + ۳ با ۲۰٪ تخفیف)",
        layer="monthly",
        description_fa="۳۰۰ پاسخ چت ایمن + ۴۰ سناریوی Trial و CRM ماهانه؛ در صورت خرید در ۷۲ ساعت اول، کل ماژول ۱ رایگان باز می‌شود!",
        price_irr_economic=3_800_000,   # 380,000 Toman
        price_irr_strong=6_700_000,     # 670,000 Toman
        price_usd_cents_econ=1500,      # $15/mo
        price_usd_cents_strong=2500,    # $25/mo
        grants=(
            {
                "module_code": "mod_2_chat",
                "billing_cycle": "monthly",
                "audio_engine": "none",
                "quota_unit": "messages",
                "quota_total": 300,
                "duration_days": 30,
            },
            {
                "module_code": "mod_3_crm",
                "billing_cycle": "monthly",
                "audio_engine": "none",
                "quota_unit": "runs",
                "quota_total": 40,
                "duration_days": 30,
            },
        ),
    ),
    "mod_4_pack_5h": ModularSKU(
        sku="mod_4_pack_5h",
        title_fa="ماژول ۴ — بسته ۵ ساعت دستیار زنده وسط کلاس (Whisper Pro)",
        layer="metered_pack",
        description_fa="۳۰۰ دقیقه (۵ ساعت) شنیدن دوکاناله زنده با VAD + کارت‌های فوری و گزارش پایان کلاس (اعتبار ۶۰ روزه).",
        price_irr_economic=6_900_000,   # 690,000 Toman (covers Whisper-1 + VAD cost + healthy margin)
        price_irr_strong=7_500_000,     # 750,000 Toman
        price_usd_cents_econ=1500,      # $15
        price_usd_cents_strong=1900,    # $19
        grants=(
            {
                "module_code": "mod_4_live_audio",
                "billing_cycle": "metered_pack",
                "audio_engine": "whisper_1",
                "quota_unit": "seconds",
                "quota_total": 5 * 3600,
                "duration_days": 60,
            },
        ),
    ),
    "mod_4_pack_10h": ModularSKU(
        sku="mod_4_pack_10h",
        title_fa="ماژول ۴ — بسته ۱۰ ساعت دستیار زنده وسط کلاس (Whisper Pro)",
        layer="metered_pack",
        description_fa="۶۰۰ دقیقه (۱۰ ساعت) شنیدن دوکاناله زنده با VAD + خلاصه خودکار پایان کلاس (اعتبار ۶۰ روزه).",
        price_irr_economic=12_900_000,  # 1,290,000 Toman
        price_irr_strong=13_900_000,    # 1,390,000 Toman
        price_usd_cents_econ=2700,      # $27
        price_usd_cents_strong=3200,    # $32
        grants=(
            {
                "module_code": "mod_4_live_audio",
                "billing_cycle": "metered_pack",
                "audio_engine": "whisper_1",
                "quota_unit": "seconds",
                "quota_total": 10 * 3600,
                "duration_days": 60,
            },
        ),
    ),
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


def _qualifies_for_mod1_bonus(skus: list[str], user: User) -> bool:
    if not is_eligible_for_72h_mod1_bonus(user):
        return False
    sku_set = set(skus)
    return "bundle_2_3_monthly" in sku_set or (
        "mod_2_monthly" in sku_set and "mod_3_monthly" in sku_set
    )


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
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="At least one module SKU is required.")

    unique_skus = list(dict.fromkeys(skus))
    for s in unique_skus:
        if s not in PREPLY_MODULAR_CATALOG:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Unknown module SKU: {s}")

    bonus_mod1 = _qualifies_for_mod1_bonus(unique_skus, user)

    total_amount = 0
    for s in unique_skus:
        # If user qualified for 72h Mod 1 bonus AND selected mod_1_launch, make mod_1_launch free!
        if s == "mod_1_launch" and bonus_mod1:
            continue
        total_amount += _sku_price(PREPLY_MODULAR_CATALOG[s], model_tier, currency)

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
        bonus_mod1_unlocked=bonus_mod1,
    )
    db.add(tx)
    await db.flush()
    return tx, init_res.payment_url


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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment transaction not found")

    # Idempotent: if already paid, do not double-provision
    if tx.status == "paid":
        return tx

    gateway = resolve_payment_gateway(tx.gateway)
    v_res = await gateway.verify(authority=tx.authority, amount=tx.amount)
    if not v_res.verified:
        tx.status = "failed"
        await db.flush()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=v_res.message)

    now = datetime.now(timezone.utc)
    tx.status = "paid"
    tx.ref_id = v_res.ref_id
    tx.paid_at = now

    effective_skus = list(tx.items_json)
    if tx.bonus_mod1_unlocked and "mod_1_launch" not in effective_skus:
        effective_skus.append("mod_1_launch")

    unlock_profile_drafts = False
    for sku_code in effective_skus:
        sku = PREPLY_MODULAR_CATALOG[sku_code]
        plan_mode = (
            "one_time_launch"
            if sku.layer == "one_time"
            else ("audio_pack" if sku.layer == "metered_pack" else "modular_monthly")
        )
        max_days = max(int(g["duration_days"]) for g in sku.grants)
        sub = Subscription(
            user_id=user.id,
            agent_code=tx.agent_code,
            plan_mode=plan_mode,
            model_tier=tx.model_tier,
            status="active",
            starts_at=now,
            expires_at=now + timedelta(days=max_days),
        )
        db.add(sub)
        await db.flush()

        for g in sku.grants:
            mod_code = str(g["module_code"])
            if mod_code == "mod_1_profile":
                unlock_profile_drafts = True
            db.add(
                ModuleEntitlement(
                    user_id=user.id,
                    subscription_id=sub.id,
                    agent_code=tx.agent_code,
                    module_code=mod_code,
                    billing_cycle=str(g["billing_cycle"]),
                    audio_engine=str(g["audio_engine"]),
                    is_enabled=True,
                    quota_unit=str(g["quota_unit"]),
                    quota_total=int(g["quota_total"]),
                    quota_remaining=int(g["quota_total"]),
                    resets_at=now + timedelta(days=int(g["duration_days"])),
                )
            )

    if unlock_profile_drafts:
        prof = (await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))).scalar_one_or_none()
        if prof is not None:
            drafts = (
                await db.execute(select(ProfileDraft).where(ProfileDraft.tutor_profile_id == prof.id))
            ).scalars().all()
            for d in drafts:
                d.access_level = "full_unlocked"

    await db.flush()
    return tx
