import base64
import pytest
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import StudentMemory, UsageLedger


@pytest.mark.asyncio
async def test_module4_live_copilot_free_web_speech_pro_whisper_and_bge_memory(
    api_client: AsyncClient,
    db_session: AsyncSession,
) -> None:
    # 1. Signup + create student
    r_otp = await api_client.post("/api/v1/auth/otp/request", json={"phone_e164": "+989126667788"})
    r_ver = await api_client.post(
        "/api/v1/auth/otp/verify",
        json={"phone_e164": "+989126667788", "otp_code": r_otp.json()["dev_otp_code"], "full_name": "Kaveh Live"},
    )
    user_id = r_ver.json()["user_id"]
    headers = {"Authorization": f"Bearer {r_ver.json()['access_token']}"}

    r_st = await api_client.post(
        "/api/v1/agents/preply/students",
        json={"display_name": "Elena", "goal_summary": "Business English", "cefr_level": "B1"},
        headers=headers,
    )
    student_id = r_st.json()["id"]

    # 2. Before 72h boost, Live Copilot MUST return 402
    r_blocked = await api_client.post(
        "/api/v1/agents/preply/live/utterance",
        json={"speaker": "student", "text": "I am agree", "duration_seconds": 5},
        headers=headers,
    )
    assert r_blocked.status_code == 402

    # 3. Link Telegram + activate 72h Boost (default free browser_web_speech 600s)
    await api_client.post(
        "/api/v1/auth/channels/link",
        json={"channel_type": "telegram", "external_id": "tg_live_1122"},
        headers=headers,
    )
    r_boost = await api_client.post("/api/v1/entitlements/activate-72h-boost", json={}, headers=headers)
    assert r_boost.status_code == 200

    # 4. Utterance at Trial minute 15 -> returns Error Catcher + Instant Answer + Trial Timer!
    r_utt = await api_client.post(
        "/api/v1/agents/preply/live/utterance",
        json={
            "speaker": "student",
            "text": "I am agree, what is the difference between make and do?",
            "duration_seconds": 5,
            "elapsed_lesson_seconds": 900,
            "lesson_type": "trial",
        },
        headers=headers,
    )
    assert r_utt.status_code == 200
    utt_data = r_utt.json()
    assert utt_data["audio_engine"] == "browser_web_speech"
    assert utt_data["quota_seconds_remaining"] == 595
    card_types = {c["card_type"] for c in utt_data["cards"]}
    assert "error_catcher" in card_types
    assert "instant_answer" in card_types
    assert "trial_timer" in card_types

    # 5. Whisper audio chunk MUST be rejected (403) on free browser_web_speech plan
    fake_webm_b64 = base64.b64encode(b"WEBM_FAKE_AUDIO_BYTES_12345678").decode()
    r_audio_denied = await api_client.post(
        "/api/v1/agents/preply/live/audio-chunk",
        json={"speaker": "student", "audio_base64": fake_webm_b64, "duration_seconds": 5},
        headers=headers,
    )
    assert r_audio_denied.status_code == 403

    # 6. Purchase 5h Whisper Audio Pack -> audio-chunk succeeds and bills Whisper-1 in usage_ledger!
    r_chk = await api_client.post(
        "/api/v1/billing/checkout",
        json={"skus": ["mod_4_pack_5h"], "model_tier": "economic", "currency": "IRR", "gateway": "sandbox"},
        headers=headers,
    )
    await api_client.post("/api/v1/billing/verify", json={"authority": r_chk.json()["authority"]}, headers=headers)

    r_audio_ok = await api_client.post(
        "/api/v1/agents/preply/live/audio-chunk",
        json={"speaker": "student", "audio_base64": fake_webm_b64, "duration_seconds": 5},
        headers=headers,
    )
    assert r_audio_ok.status_code == 200
    assert r_audio_ok.json()["audio_engine"] == "whisper_1"
    assert r_audio_ok.json()["quota_seconds_remaining"] == 5 * 3600 - 5

    whisper_logs = (
        await db_session.execute(
            select(UsageLedger).where(UsageLedger.user_id == user_id, UsageLedger.arvan_model_id == "Whisper-1")
        )
    ).scalars().all()
    assert len(whisper_logs) == 1
    assert whisper_logs[0].audio_seconds == 5

    # 7. Finalize lesson -> builds policy-safe summary + saves 1024-dim Bge-m3 student memory!
    r_fin = await api_client.post(
        "/api/v1/agents/preply/live/finalize",
        json={
            "student_id": student_id,
            "student_name": "Elena",
            "target_language": "en",
            "turns": [
                {"speaker": "student", "text": "I am agree and I go yesterday to the office."},
                {"speaker": "tutor", "text": "Great try! Remember to say I agree and I went yesterday."},
            ],
        },
        headers=headers,
    )
    assert r_fin.status_code == 200
    fin = r_fin.json()
    assert fin["policy_check_passed"] is True
    assert fin["memory_saved"] is True
    assert fin["embedding_dimensions"] == 1024

    mem_rows = (
        await db_session.execute(select(StudentMemory).where(StudentMemory.student_id == student_id))
    ).scalars().all()
    assert len(mem_rows) == 1
    assert len(mem_rows[0].embedding_json) == 1024
