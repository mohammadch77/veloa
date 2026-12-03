import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_modular_checkout_72h_bonus_and_admin_cost_summary(api_client: AsyncClient) -> None:
    # 1. Signup + create locked Free Hook profile draft
    r_otp = await api_client.post("/api/v1/auth/otp/request", json={"phone_e164": "+989124445566"})
    r_ver = await api_client.post(
        "/api/v1/auth/otp/verify",
        json={"phone_e164": "+989124445566", "otp_code": r_otp.json()["dev_otp_code"], "full_name": "Neda Tutor"},
    )
    headers = {"Authorization": f"Bearer {r_ver.json()['access_token']}"}

    await api_client.post(
        "/api/v1/agents/preply/onboarding",
        json={
            "target_language": "fr",
            "native_language": "fa",
            "region_country": "Iran",
            "timezone": "Asia/Tehran",
            "is_native_speaker": False,
        },
        headers=headers,
    )
    r_draft = await api_client.post("/api/v1/agents/preply/profile/generate", json={}, headers=headers)
    assert r_draft.status_code == 200
    assert r_draft.json()["is_locked"] is True

    # 2. Fetch modular catalog (user signed up < 72h ago -> eligible for free Mod 1 bonus)
    r_cat = await api_client.get("/api/v1/billing/catalog?model_tier=strong", headers=headers)
    assert r_cat.status_code == 200
    assert r_cat.json()["eligible_for_72h_mod1_bonus"] is True
    assert len(r_cat.json()["items"]) == 6

    # 3. Checkout Growth Bundle (Mod 2 + Mod 3) + 5h Audio Pack -> Mod 1 MUST unlock FREE via 72h bonus!
    r_chk = await api_client.post(
        "/api/v1/billing/checkout",
        json={
            "skus": ["bundle_2_3_monthly", "mod_4_pack_5h"],
            "model_tier": "strong",
            "currency": "IRR",
            "gateway": "sandbox",
        },
        headers=headers,
    )
    assert r_chk.status_code == 200
    chk = r_chk.json()
    assert chk["bonus_mod1_unlocked"] is True
    assert chk["amount"] == 6_700_000 + 7_500_000

    # 4. Verify payment -> idempotent fulfillment + profile auto-unlocked + Whisper pack granted!
    r_pay = await api_client.post(
        "/api/v1/billing/verify",
        json={"authority": chk["authority"]},
        headers=headers,
    )
    assert r_pay.status_code == 200
    assert r_pay.json()["status"] == "paid"

    # Second verify call MUST be idempotent
    r_pay2 = await api_client.post(
        "/api/v1/billing/verify",
        json={"authority": chk["authority"]},
        headers=headers,
    )
    assert r_pay2.status_code == 200
    assert r_pay2.json()["ref_id"] == r_pay.json()["ref_id"]

    # Confirm locked draft was automatically unlocked by the 72h Mod 1 bonus!
    r_latest = await api_client.get("/api/v1/agents/preply/profile/latest", headers=headers)
    assert r_latest.status_code == 200
    assert r_latest.json()["is_locked"] is False
    assert r_latest.json()["video_script"] is not None

    # Confirm Whisper 5h audio pack entitlement exists
    r_ent = await api_client.get("/api/v1/entitlements?agent_code=preply_tutor", headers=headers)
    whisper_ents = [e for e in r_ent.json() if e["module_code"] == "mod_4_live_audio" and e["audio_engine"] == "whisper_1"]
    assert len(whisper_ents) == 1
    assert whisper_ents[0]["quota_remaining"] == 5 * 3600

    # 5. Admin ArvanCloud Usage & Revenue Summary (requires X-Admin-Key)
    r_unauth = await api_client.get("/api/v1/admin/usage-summary")
    assert r_unauth.status_code == 403

    r_admin = await api_client.get(
        "/api/v1/admin/usage-summary",
        headers={"X-Admin-Key": "veloa-dev-admin-key"},
    )
    assert r_admin.status_code == 200
    summary = r_admin.json()
    assert summary["paid_transactions_count"] == 1
    assert summary["total_revenue_irr"] == 14_200_000
    assert len(summary["breakdown_by_model"]) >= 1
    assert summary["estimated_gross_margin_pct"] > 90.0
