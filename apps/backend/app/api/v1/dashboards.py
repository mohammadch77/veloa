from datetime import datetime, timedelta, timezone
import hmac
from typing import Any, Literal

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.auth import _normalize_phone
from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import (
    ModuleEntitlement,
    PaymentTransaction,
    ProfileDraft,
    Student,
    Subscription,
    TutorProfile,
    UsageLedger,
    User,
)
from app.services.billing_service import PREPLY_MODULAR_CATALOG

router = APIRouter(tags=["Dashboards (Customer & Admin)"])

MODULE_LABELS_FA: dict[str, str] = {
    "mod_1_profile": "ماژول ۱ • استودیو پروفایل و قیمت‌گذاری",
    "mod_2_chat": "ماژول ۲ • چت ایمن، اکستنشن و تلگرام",
    "mod_3_crm": "ماژول ۳ • تبدیل Trial، CRM و Super Tutor",
    "mod_4_live_audio": "ماژول ۴ • همیار صوتی زنده کلاس",
}


def _require_admin(x_admin_key: str | None) -> None:
    settings = get_settings()
    if not x_admin_key or not hmac.compare_digest(x_admin_key, settings.ADMIN_API_KEY):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="کلید ادمین نامعتبر است (Invalid admin API key)",
        )


def _sku_titles(items_json: list[str] | None) -> list[str]:
    out: list[str] = []
    for code in items_json or []:
        sku = PREPLY_MODULAR_CATALOG.get(code)
        out.append(sku.title_fa if sku else code)
    return out


def _toman_from_tx(tx: PaymentTransaction) -> int:
    if tx.currency == "IRR":
        return int(tx.amount // 10)
    return int(tx.amount)


# =====================================================================
# 1. CUSTOMER FULL-ACCESS DASHBOARD APIs (/api/v1/customer/*)
# =====================================================================


class CustomerProfileUpdateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    ui_locale: Literal["fa", "en"] = "fa"


class CustomerModelTierSwitchRequest(BaseModel):
    model_tier: Literal["economic", "strong"]


@router.get("/customer/dashboard")
async def get_customer_dashboard(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    # Active subscriptions
    subs = (
        await db.execute(
            select(Subscription)
            .where(Subscription.user_id == current_user.id, Subscription.status == "active")
            .order_by(Subscription.created_at.desc())
        )
    ).scalars().all()

    paid_subs = [s for s in subs if s.plan_mode != "free_forever"]
    primary_sub = paid_subs[0] if paid_subs else (subs[0] if subs else None)
    can_switch_tier = any(s.plan_mode == "dual_tier_all" for s in subs)

    # Active module entitlements
    ents = (
        await db.execute(
            select(ModuleEntitlement)
            .join(Subscription, ModuleEntitlement.subscription_id == Subscription.id)
            .where(
                ModuleEntitlement.user_id == current_user.id,
                ModuleEntitlement.is_enabled.is_(True),
                Subscription.status == "active",
            )
            .order_by(ModuleEntitlement.module_code.asc())
        )
    ).scalars().all()

    # Deduplicate by module_code keeping highest remaining quota
    best_ents: dict[str, ModuleEntitlement] = {}
    for e in ents:
        prev = best_ents.get(e.module_code)
        if prev is None or e.quota_remaining > prev.quota_remaining:
            best_ents[e.module_code] = e

    entitlements_out = []
    chat_rem = 0
    audio_secs_rem = 0
    for code, e in best_ents.items():
        used = max(0, e.quota_total - e.quota_remaining)
        used_pct = int(round((used / e.quota_total) * 100)) if e.quota_total > 0 else 0
        if code == "mod_2_chat":
            chat_rem = e.quota_remaining
        if code == "mod_4_live_audio":
            audio_secs_rem = e.quota_remaining
        entitlements_out.append(
            {
                "module_code": e.module_code,
                "title_fa": MODULE_LABELS_FA.get(e.module_code, e.module_code),
                "agent_code": e.agent_code,
                "billing_cycle": e.billing_cycle,
                "audio_engine": e.audio_engine,
                "quota_unit": e.quota_unit,
                "quota_total": e.quota_total,
                "quota_remaining": e.quota_remaining,
                "used_pct": used_pct,
                "resets_at": e.resets_at.isoformat() if e.resets_at else None,
            }
        )

    # All customer orders / transactions
    txs = (
        await db.execute(
            select(PaymentTransaction)
            .where(PaymentTransaction.user_id == current_user.id)
            .order_by(PaymentTransaction.created_at.desc())
        )
    ).scalars().all()

    paid_txs = [t for t in txs if t.status == "paid"]
    total_spent_toman = sum(_toman_from_tx(t) for t in paid_txs if t.currency == "IRR")

    orders_out = [
        {
            "id": t.id,
            "authority": t.authority,
            "ref_id": t.ref_id,
            "agent_code": t.agent_code,
            "gateway": t.gateway,
            "currency": t.currency,
            "amount_toman": _toman_from_tx(t),
            "model_tier": t.model_tier,
            "items_json": t.items_json or [],
            "items_titles_fa": _sku_titles(t.items_json),
            "status": t.status,
            "bonus_mod1_unlocked": t.bonus_mod1_unlocked,
            "created_at": t.created_at.isoformat() if t.created_at else None,
            "paid_at": t.paid_at.isoformat() if t.paid_at else None,
        }
        for t in txs
    ]

    # Students & drafts counts
    students_count = (
        await db.execute(select(func.count(Student.id)).where(Student.user_id == current_user.id))
    ).scalar_one() or 0

    tutor_profile = (
        await db.execute(select(TutorProfile).where(TutorProfile.user_id == current_user.id))
    ).scalar_one_or_none()

    latest_draft = None
    drafts_count = 0
    if tutor_profile:
        drafts_count = (
            await db.execute(
                select(func.count(ProfileDraft.id)).where(ProfileDraft.tutor_profile_id == tutor_profile.id)
            )
        ).scalar_one() or 0
        latest_draft = (
            await db.execute(
                select(ProfileDraft)
                .where(ProfileDraft.tutor_profile_id == tutor_profile.id)
                .order_by(ProfileDraft.created_at.desc())
                .limit(1)
            )
        ).scalar_one_or_none()

    # Usage activity & 7-day chart
    usage_rows = (
        await db.execute(
            select(UsageLedger)
            .where(UsageLedger.user_id == current_user.id)
            .order_by(UsageLedger.created_at.desc())
            .limit(100)
        )
    ).scalars().all()

    now = datetime.now(timezone.utc)
    day_buckets: dict[str, dict[str, int]] = {}
    for offset in range(6, -1, -1):
        d = (now - timedelta(days=offset)).strftime("%m/%d")
        day_buckets[d] = {"calls": 0, "tokens": 0}

    for row in usage_rows:
        if row.created_at:
            key = row.created_at.strftime("%m/%d")
            if key in day_buckets:
                day_buckets[key]["calls"] += 1
                day_buckets[key]["tokens"] += (row.input_tokens or 0) + (row.output_tokens or 0)

    daily_usage_7d = [
        {"date": k, "calls": v["calls"], "tokens": v["tokens"]}
        for k, v in day_buckets.items()
    ]

    recent_activity = [
        {
            "id": r.id,
            "module_code": r.module_code,
            "module_title_fa": MODULE_LABELS_FA.get(r.module_code, r.module_code),
            "model_id": r.arvan_model_id,
            "input_tokens": r.input_tokens,
            "output_tokens": r.output_tokens,
            "audio_seconds": r.audio_seconds,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in usage_rows[:12]
    ]

    return {
        "user": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "phone_e164": current_user.phone_e164,
            "ui_locale": current_user.ui_locale,
            "created_at": current_user.created_at.isoformat() if current_user.created_at else None,
        },
        "active_plan": {
            "model_tier": primary_sub.model_tier if primary_sub else "economic",
            "plan_mode": primary_sub.plan_mode if primary_sub else "free_forever",
            "status": primary_sub.status if primary_sub else "active",
            "expires_at": primary_sub.expires_at.isoformat() if (primary_sub and primary_sub.expires_at) else None,
            "active_modules_count": len(entitlements_out),
            "can_switch_tier": can_switch_tier,
        },
        "kpis": {
            "total_orders": len(txs),
            "paid_orders": len(paid_txs),
            "total_spent_toman": total_spent_toman,
            "active_students": int(students_count),
            "drafts_generated": int(drafts_count),
            "total_ai_calls": len(usage_rows),
            "chat_quota_remaining": int(chat_rem),
            "audio_minutes_remaining": int(audio_secs_rem // 60),
        },
        "profile_summary": {
            "has_profile": tutor_profile is not None,
            "target_language": tutor_profile.target_language if tutor_profile else None,
            "region_country": tutor_profile.region_country if tutor_profile else None,
            "audit_score": latest_draft.audit_score if latest_draft else None,
            "recommended_price": float(latest_draft.recommended_price) if latest_draft else None,
            "niche_title": latest_draft.niche_title if latest_draft else None,
            "headline": latest_draft.headline if latest_draft else None,
        },
        "entitlements": entitlements_out,
        "orders": orders_out,
        "recent_activity": recent_activity,
        "daily_usage_7d": daily_usage_7d,
    }


@router.patch("/customer/profile")
async def update_customer_profile(
    payload: CustomerProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    current_user.full_name = payload.full_name.strip()
    current_user.ui_locale = payload.ui_locale
    await db.commit()
    return {
        "updated": True,
        "full_name": current_user.full_name,
        "ui_locale": current_user.ui_locale,
    }


@router.patch("/customer/model-tier")
async def switch_customer_model_tier(
    payload: CustomerModelTierSwitchRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    subs = (
        await db.execute(
            select(Subscription).where(
                Subscription.user_id == current_user.id,
                Subscription.status == "active",
                Subscription.plan_mode == "dual_tier_all",
            )
        )
    ).scalars().all()
    if not subs:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="حساب شما مجوز تغییر دستی بین تیر اقتصادی و قوی را ندارد.",
        )
    for sub in subs:
        sub.model_tier = payload.model_tier
    await db.commit()
    return {
        "ok": True,
        "model_tier": payload.model_tier,
    }


# =====================================================================
# 2. ADMIN FULL-ACCESS CONTROL CENTER APIs (/api/v1/admin/*)
# =====================================================================


class AdminProvisionUserRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=8, max_length=20)
    model_tier: Literal["economic", "strong"] = "strong"
    plan_preset: Literal["free", "mod1_only", "growth_bundle", "full_all_modules"] = "full_all_modules"
    duration_days: int = Field(default=30, ge=1, le=365)


class AdminOrderStatusUpdateRequest(BaseModel):
    status: Literal["paid", "pending", "failed", "refunded"]


async def _apply_plan_preset(
    db: AsyncSession,
    user: User,
    *,
    model_tier: str,
    plan_preset: str,
    duration_days: int,
) -> None:
    now = datetime.now(timezone.utc)
    exp = now + timedelta(days=duration_days)

    # Mark previous active subs replaced
    old_subs = (
        await db.execute(select(Subscription).where(Subscription.user_id == user.id, Subscription.status == "active"))
    ).scalars().all()
    for s in old_subs:
        s.status = "replaced"
    old_ents = (
        await db.execute(select(ModuleEntitlement).where(ModuleEntitlement.user_id == user.id, ModuleEntitlement.is_enabled.is_(True)))
    ).scalars().all()
    for e in old_ents:
        e.is_enabled = False

    plan_mode = "free_forever" if plan_preset == "free" else "modular_monthly"
    sub = Subscription(
        user_id=user.id,
        agent_code="preply_tutor",
        plan_mode=plan_mode,
        model_tier=model_tier,
        status="active",
        starts_at=now,
        expires_at=None if plan_preset == "free" else exp,
    )
    db.add(sub)
    await db.flush()

    preset_grants: dict[str, list[tuple[str, str, str, str, int]]] = {
        "free": [
            ("mod_1_profile", "free_hook", "none", "previews", 2),
            ("mod_2_chat", "free_hook", "none", "messages", 8),
            ("mod_3_crm", "free_hook", "none", "runs", 1),
        ],
        "mod1_only": [
            ("mod_1_profile", "one_time", "none", "runs", 5),
            ("mod_2_chat", "free_hook", "none", "messages", 15),
        ],
        "growth_bundle": [
            ("mod_1_profile", "one_time", "none", "runs", 5),
            ("mod_2_chat", "monthly", "none", "messages", 300),
            ("mod_3_crm", "monthly", "none", "runs", 40),
        ],
        "full_all_modules": [
            ("mod_1_profile", "one_time", "none", "runs", 10),
            ("mod_2_chat", "monthly", "none", "messages", 500),
            ("mod_3_crm", "monthly", "none", "runs", 100),
            ("mod_4_live_audio", "metered_pack", "whisper_1", "seconds", 18000),
        ],
    }

    for mod_code, cycle, engine, unit, total in preset_grants[plan_preset]:
        db.add(
            ModuleEntitlement(
                user_id=user.id,
                subscription_id=sub.id,
                agent_code="preply_tutor",
                module_code=mod_code,
                billing_cycle=cycle,
                audio_engine=engine,
                is_enabled=True,
                quota_unit=unit,
                quota_total=total,
                quota_remaining=total,
                resets_at=None if plan_preset == "free" else exp,
            )
        )

    if plan_preset != "free":
        prof = (await db.execute(select(TutorProfile).where(TutorProfile.user_id == user.id))).scalar_one_or_none()
        if prof:
            drafts = (
                await db.execute(select(ProfileDraft).where(ProfileDraft.tutor_profile_id == prof.id))
            ).scalars().all()
            for d in drafts:
                d.access_level = "full_unlocked"


@router.get("/admin/overview")
async def get_admin_overview(
    x_admin_key: str | None = Header(default=None),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    _require_admin(x_admin_key)

    users = (await db.execute(select(User).order_by(User.created_at.desc()))).scalars().all()
    subs = (await db.execute(select(Subscription).order_by(Subscription.created_at.desc()))).scalars().all()
    ents = (await db.execute(select(ModuleEntitlement).where(ModuleEntitlement.is_enabled.is_(True)))).scalars().all()
    txs = (await db.execute(select(PaymentTransaction).order_by(PaymentTransaction.created_at.desc()))).scalars().all()
    usage_rows = (await db.execute(select(UsageLedger).order_by(UsageLedger.created_at.desc()))).scalars().all()

    students_count = (await db.execute(select(func.count(Student.id)))).scalar_one() or 0
    drafts_count = (await db.execute(select(func.count(ProfileDraft.id)))).scalar_one() or 0

    users_by_id = {u.id: u for u in users}

    # Index active sub & entitlements per user
    active_sub_by_user: dict[str, Subscription] = {}
    for s in subs:
        if s.status == "active" and s.user_id not in active_sub_by_user:
            active_sub_by_user[s.user_id] = s

    mods_by_user: dict[str, list[str]] = {}
    for e in ents:
        sub = active_sub_by_user.get(e.user_id)
        if sub and e.subscription_id == sub.id:
            mods_by_user.setdefault(e.user_id, []).append(e.module_code)

    orders_by_user: dict[str, list[PaymentTransaction]] = {}
    for t in txs:
        orders_by_user.setdefault(t.user_id, []).append(t)

    usage_by_user: dict[str, list[UsageLedger]] = {}
    for r in usage_rows:
        usage_by_user.setdefault(r.user_id, []).append(r)

    # Global KPIs
    paid_txs = [t for t in txs if t.status == "paid"]
    pending_txs = [t for t in txs if t.status == "pending"]
    total_rev_irr = sum(t.amount for t in paid_txs if t.currency == "IRR")
    total_cost_irr = sum(r.estimated_cost_irr or 0 for r in usage_rows)
    total_rev_toman = int(total_rev_irr // 10)
    total_cost_toman = int(total_cost_irr // 10)
    net_profit_toman = total_rev_toman - total_cost_toman
    margin_pct = round(((total_rev_irr - total_cost_irr) / total_rev_irr) * 100.0, 1) if total_rev_irr > 0 else 0.0

    # 7-day chart series
    now = datetime.now(timezone.utc)
    daily: dict[str, dict[str, int]] = {}
    for offset in range(6, -1, -1):
        d = (now - timedelta(days=offset)).strftime("%m/%d")
        daily[d] = {"revenue_toman": 0, "cost_toman": 0, "ai_calls": 0}

    for t in paid_txs:
        ts = t.paid_at or t.created_at
        if ts:
            k = ts.strftime("%m/%d")
            if k in daily and t.currency == "IRR":
                daily[k]["revenue_toman"] += int(t.amount // 10)

    for r in usage_rows:
        if r.created_at:
            k = r.created_at.strftime("%m/%d")
            if k in daily:
                daily[k]["ai_calls"] += 1
                daily[k]["cost_toman"] += int((r.estimated_cost_irr or 0) // 10)

    daily_metrics_7d = [
        {
            "date": k,
            "revenue_toman": v["revenue_toman"],
            "cost_toman": v["cost_toman"],
            "ai_calls": v["ai_calls"],
        }
        for k, v in daily.items()
    ]

    # Per-model cost ledger
    model_map: dict[str, dict[str, Any]] = {}
    for r in usage_rows:
        m = model_map.setdefault(
            r.arvan_model_id,
            {
                "arvan_model_id": r.arvan_model_id,
                "calls_count": 0,
                "total_input_tokens": 0,
                "total_output_tokens": 0,
                "total_audio_seconds": 0,
                "total_cost_irr": 0,
                "total_cost_toman": 0,
            },
        )
        m["calls_count"] += 1
        m["total_input_tokens"] += r.input_tokens or 0
        m["total_output_tokens"] += r.output_tokens or 0
        m["total_audio_seconds"] += r.audio_seconds or 0
        m["total_cost_irr"] += r.estimated_cost_irr or 0
        m["total_cost_toman"] = int(m["total_cost_irr"] // 10)

    users_out = []
    for u in users:
        sub = active_sub_by_user.get(u.id)
        u_txs = orders_by_user.get(u.id, [])
        u_usage = usage_by_user.get(u.id, [])
        users_out.append(
            {
                "id": u.id,
                "full_name": u.full_name,
                "phone_e164": u.phone_e164,
                "created_at": u.created_at.isoformat() if u.created_at else None,
                "model_tier": sub.model_tier if sub else "economic",
                "plan_mode": sub.plan_mode if sub else "free_forever",
                "sub_status": sub.status if sub else "inactive",
                "expires_at": sub.expires_at.isoformat() if (sub and sub.expires_at) else None,
                "active_modules": sorted(set(mods_by_user.get(u.id, []))),
                "orders_count": len(u_txs),
                "spent_toman": sum(_toman_from_tx(t) for t in u_txs if t.status == "paid" and t.currency == "IRR"),
                "ai_calls_count": len(u_usage),
                "arvan_cost_toman": int(sum(r.estimated_cost_irr or 0 for r in u_usage) // 10),
            }
        )

    orders_out = []
    for t in txs[:100]:
        u = users_by_id.get(t.user_id)
        orders_out.append(
            {
                "id": t.id,
                "user_id": t.user_id,
                "user_name": u.full_name if u else "کاربر",
                "user_phone": u.phone_e164 if u else "",
                "authority": t.authority,
                "ref_id": t.ref_id,
                "gateway": t.gateway,
                "currency": t.currency,
                "amount_toman": _toman_from_tx(t),
                "model_tier": t.model_tier,
                "items_json": t.items_json or [],
                "items_titles_fa": _sku_titles(t.items_json),
                "status": t.status,
                "bonus_mod1_unlocked": t.bonus_mod1_unlocked,
                "created_at": t.created_at.isoformat() if t.created_at else None,
                "paid_at": t.paid_at.isoformat() if t.paid_at else None,
            }
        )

    recent_usage = []
    for r in usage_rows[:25]:
        u = users_by_id.get(r.user_id)
        recent_usage.append(
            {
                "id": r.id,
                "user_name": u.full_name if u else "کاربر",
                "user_phone": u.phone_e164 if u else "",
                "module_code": r.module_code,
                "module_title_fa": MODULE_LABELS_FA.get(r.module_code, r.module_code),
                "model_id": r.arvan_model_id,
                "input_tokens": r.input_tokens,
                "output_tokens": r.output_tokens,
                "audio_seconds": r.audio_seconds,
                "cost_toman": int((r.estimated_cost_irr or 0) // 10),
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
        )

    return {
        "kpis": {
            "total_users": len(users),
            "active_subscriptions": len(active_sub_by_user),
            "paid_orders": len(paid_txs),
            "pending_orders": len(pending_txs),
            "total_revenue_toman": total_rev_toman,
            "total_arvan_cost_toman": total_cost_toman,
            "net_profit_toman": net_profit_toman,
            "gross_margin_pct": margin_pct,
            "total_ai_calls": len(usage_rows),
            "total_students": int(students_count),
            "total_drafts": int(drafts_count),
        },
        "daily_metrics_7d": daily_metrics_7d,
        "model_breakdown": list(model_map.values()),
        "users": users_out,
        "orders": orders_out,
        "recent_usage": recent_usage,
    }


@router.post("/admin/users")
async def admin_provision_user(
    payload: AdminProvisionUserRequest,
    x_admin_key: str | None = Header(default=None),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    """Create or upgrade any customer account & grant module entitlements directly from Admin Panel."""
    _require_admin(x_admin_key)
    phone = _normalize_phone(payload.phone)
    user = (await db.execute(select(User).where(User.phone_e164 == phone))).scalar_one_or_none()
    created = False
    if user is None:
        user = User(phone_e164=phone, full_name=payload.full_name.strip(), ui_locale="fa")
        db.add(user)
        await db.flush()
        created = True
    else:
        user.full_name = payload.full_name.strip()

    await _apply_plan_preset(
        db,
        user,
        model_tier=payload.model_tier,
        plan_preset=payload.plan_preset,
        duration_days=payload.duration_days,
    )
    await db.commit()
    return {
        "ok": True,
        "created": created,
        "user_id": user.id,
        "phone_e164": user.phone_e164,
        "full_name": user.full_name,
        "model_tier": payload.model_tier,
        "plan_preset": payload.plan_preset,
    }


@router.patch("/admin/orders/{order_id}/status")
async def admin_update_order_status(
    order_id: str,
    payload: AdminOrderStatusUpdateRequest,
    x_admin_key: str | None = Header(default=None),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    """Allow Admin to approve/fulfill a pending order or mark failed/refunded."""
    _require_admin(x_admin_key)
    tx = (await db.execute(select(PaymentTransaction).where(PaymentTransaction.id == order_id))).scalar_one_or_none()
    if tx is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="سفارش یافت نشد.")

    prev_status = tx.status
    tx.status = payload.status
    now = datetime.now(timezone.utc)

    if payload.status == "paid" and prev_status != "paid":
        tx.paid_at = now
        if not tx.ref_id:
            tx.ref_id = f"ADMIN-{tx.id[:8].upper()}"
        user = (await db.execute(select(User).where(User.id == tx.user_id))).scalar_one_or_none()
        if user:
            # Provision the SKUs inside this order
            skus = list(tx.items_json or [])
            if tx.bonus_mod1_unlocked and "mod_1_launch" not in skus:
                skus.append("mod_1_launch")
            for sku_code in skus:
                sku = PREPLY_MODULAR_CATALOG.get(sku_code)
                if not sku:
                    continue
                max_days = max(int(g["duration_days"]) for g in sku.grants)
                sub = Subscription(
                    user_id=user.id,
                    agent_code=tx.agent_code,
                    plan_mode="modular_monthly",
                    model_tier=tx.model_tier,
                    status="active",
                    starts_at=now,
                    expires_at=now + timedelta(days=max_days),
                )
                db.add(sub)
                await db.flush()
                for g in sku.grants:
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
                            resets_at=now + timedelta(days=int(g["duration_days"])),
                        )
                    )

    await db.commit()
    return {"ok": True, "order_id": tx.id, "status": tx.status, "ref_id": tx.ref_id}
