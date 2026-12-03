import asyncio
import fakeredis.aioredis
import pytest
from fastapi import HTTPException
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.services.quota_service import mask_profile_draft_if_locked, reserve_module_quota


@pytest.mark.asyncio
async def test_signup_free_hook_boost_and_anti_abuse(api_client: AsyncClient) -> None:
    # 1. Request OTP & verify signup for User 1
    r_otp = await api_client.post("/api/v1/auth/otp/request", json={"phone_e164": "+989121112233"})
    assert r_otp.status_code == 200
    code = r_otp.json()["dev_otp_code"]

    r_verify = await api_client.post(
        "/api/v1/auth/otp/verify",
        json={"phone_e164": "+989121112233", "otp_code": code, "full_name": "Ali Tutor"},
    )
    assert r_verify.status_code == 200
    data = r_verify.json()
    assert data["is_new_user"] is True
    headers = {"Authorization": f"Bearer {data['access_token']}"}

    # 2. Check Free Forever Hook entitlements
    r_ent = await api_client.get("/api/v1/entitlements?agent_code=preply_tutor", headers=headers)
    assert r_ent.status_code == 200
    ents = {e["module_code"]: e for e in r_ent.json()}
    assert ents["mod_1_profile"]["quota_remaining"] == 1
    assert ents["mod_2_chat"]["quota_remaining"] == 8
    assert ents["mod_3_crm"]["quota_remaining"] == 1
    assert ents["mod_4_live_audio"]["is_enabled"] is False

    # 3. 72h Pro Boost MUST be rejected before Telegram link
    r_boost_fail = await api_client.post("/api/v1/entitlements/activate-72h-boost", json={}, headers=headers)
    assert r_boost_fail.status_code == 403

    # 4. Link Telegram channel & activate 72h Boost (default free browser_web_speech 600s)
    r_link = await api_client.post(
        "/api/v1/auth/channels/link",
        json={"channel_type": "telegram", "external_id": "tg_99887766"},
        headers=headers,
    )
    assert r_link.status_code == 200

    r_boost = await api_client.post("/api/v1/entitlements/activate-72h-boost", json={}, headers=headers)
    assert r_boost.status_code == 200
    assert r_boost.json()["status"] == "activated"

    # 5. Re-activating 72h Boost MUST fail (409)
    r_boost_dup = await api_client.post("/api/v1/entitlements/activate-72h-boost", json={}, headers=headers)
    assert r_boost_dup.status_code == 409

    # 6. User 2 cannot reuse the same Telegram ID (Anti-farming)
    r_otp2 = await api_client.post("/api/v1/auth/otp/request", json={"phone_e164": "+989129998877"})
    r_ver2 = await api_client.post(
        "/api/v1/auth/otp/verify",
        json={"phone_e164": "+989129998877", "otp_code": r_otp2.json()["dev_otp_code"], "full_name": "Second User"},
    )
    headers2 = {"Authorization": f"Bearer {r_ver2.json()['access_token']}"}
    r_link_dup = await api_client.post(
        "/api/v1/auth/channels/link",
        json={"channel_type": "telegram", "external_id": "tg_99887766"},
        headers=headers2,
    )
    assert r_link_dup.status_code == 409


@pytest.mark.asyncio
async def test_concurrent_quota_reservation_has_zero_race_leak(
    api_client: AsyncClient,
    db_session: AsyncSession,
    fake_redis: fakeredis.aioredis.FakeRedis,
) -> None:
    # Signup creates 8 chat messages in Free Forever Hook
    r_otp = await api_client.post("/api/v1/auth/otp/request", json={"phone_e164": "+989125554433"})
    r_ver = await api_client.post(
        "/api/v1/auth/otp/verify",
        json={"phone_e164": "+989125554433", "otp_code": r_otp.json()["dev_otp_code"], "full_name": "Concurrency Tester"},
    )
    user_id = r_ver.json()["user_id"]

    # Fire 15 concurrent requests against a quota of 8 using independent DB sessions
    # (mirrors 15 real simultaneous HTTP requests hitting FastAPI workers)
    from sqlalchemy.ext.asyncio import AsyncSession as _AS, async_sessionmaker

    session_factory = async_sessionmaker(bind=db_session.bind, class_=_AS, expire_on_commit=False)

    async def try_reserve_isolated() -> bool:
        async with session_factory() as isolated_db:
            try:
                await reserve_module_quota(
                    db=isolated_db,
                    redis_client=fake_redis,
                    user_id=user_id,
                    agent_code="preply_tutor",
                    module_code="mod_2_chat",
                    amount=1,
                )
                await isolated_db.commit()
                return True
            except HTTPException as exc:
                assert exc.status_code == 402
                return False

    results = await asyncio.gather(*[try_reserve_isolated() for _ in range(15)])
    assert sum(results) == 8
    assert results.count(False) == 7


def test_server_side_preview_masking_hides_locked_sections() -> None:
    full_draft = {
        "id": "draft-1",
        "audit_score": 42,
        "audit_findings": ["Headline is too generic"],
        "niche_title": "Business German for Engineers",
        "recommended_price": 11.0,
        "headline": "Structured German Coach for Tech Professionals",
        "bio_sections": {
            "intro": "Hi, I'm Sara!",
            "experience": "SECRET FULL EXPERIENCE SECTION",
            "motivation": "SECRET MOTIVATION SECTION",
            "cta": "SECRET CTA SECTION",
        },
        "video_script": "SECRET FULL 60s VIDEO SCRIPT",
        "policy_check_passed": True,
    }

    masked = mask_profile_draft_if_locked(full_draft, "preview_locked")
    assert masked["is_locked"] is True
    assert masked["headline"] == full_draft["headline"]
    assert masked["bio_sections"]["intro"] == "Hi, I'm Sara!"
    assert masked["bio_sections"]["experience"] is None
    assert masked["bio_sections"]["motivation"] is None
    assert masked["bio_sections"]["cta"] is None
    assert masked["video_script"] is None

    unlocked = mask_profile_draft_if_locked(full_draft, "full_unlocked")
    assert unlocked["is_locked"] is False
    assert unlocked["video_script"] == "SECRET FULL 60s VIDEO SCRIPT"
    assert unlocked["bio_sections"]["cta"] == "SECRET CTA SECTION"
