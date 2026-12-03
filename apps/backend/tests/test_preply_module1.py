import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_module1_onboarding_free_preview_and_unlock_flow(api_client: AsyncClient) -> None:
    # 1. Signup via OTP
    r_otp = await api_client.post("/api/v1/auth/otp/request", json={"phone_e164": "+989123334455"})
    code = r_otp.json()["dev_otp_code"]
    r_ver = await api_client.post(
        "/api/v1/auth/otp/verify",
        json={"phone_e164": "+989123334455", "otp_code": code, "full_name": "Sara German"},
    )
    headers = {"Authorization": f"Bearer {r_ver.json()['access_token']}"}

    # 2. Submit 60-second Onboarding Wizard
    r_onb = await api_client.post(
        "/api/v1/agents/preply/onboarding",
        json={
            "target_language": "de",
            "native_language": "fa",
            "spoken_languages": [{"lang": "fa", "level": "native"}, {"lang": "en", "level": "C1"}],
            "region_country": "Iran",
            "timezone": "Asia/Tehran",
            "is_native_speaker": False,
            "experience_summary": "2 years private Goethe A1-B1 coaching",
            "certifications": ["Goethe C1"],
            "preply_review_count": 0,
        },
        headers=headers,
    )
    assert r_onb.status_code == 200
    assert r_onb.json()["target_language"] == "de"

    # 3. Generate Profile in Free Hook mode -> MUST be server-masked!
    r_gen = await api_client.post(
        "/api/v1/agents/preply/profile/generate",
        json={"existing_headline": "German teacher", "existing_bio": "I teach German"},
        headers=headers,
    )
    assert r_gen.status_code == 200
    draft = r_gen.json()
    assert draft["is_locked"] is True
    assert draft["access_level"] == "preview_locked"
    assert draft["policy_check_passed"] is True
    assert draft["recommended_price"] == 10.0  # DE non-native entry p25
    assert len(draft["pricing_ladder"]["stages"]) == 3
    assert draft["headline"] != ""
    assert draft["bio_sections"]["intro"] is not None
    # Server-side masking check: locked sections MUST NOT leak!
    assert draft["bio_sections"]["experience"] is None
    assert draft["bio_sections"]["motivation"] is None
    assert draft["bio_sections"]["cta"] is None
    assert draft["video_script"] is None
    assert draft["availability_heatmap"] is None

    # 4. Second Free preview attempt MUST be blocked (402 - quota exhausted)
    r_gen2 = await api_client.post("/api/v1/agents/preply/profile/generate", json={}, headers=headers)
    assert r_gen2.status_code == 402

    # 5. Simulate One-Time Launch Pass unlock (dev mode) -> Full Studio unlocked!
    r_unlock = await api_client.post("/api/v1/agents/preply/profile/dev-unlock", headers=headers)
    assert r_unlock.status_code == 200
    full = r_unlock.json()
    assert full["is_locked"] is False
    assert full["access_level"] == "full_unlocked"
    assert full["bio_sections"]["experience"] is not None
    assert full["bio_sections"]["cta"] is not None
    assert full["video_script"] is not None
    assert len(full["availability_heatmap"]) >= 2
