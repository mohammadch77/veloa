import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_modules_2_and_3_full_workflow(api_client: AsyncClient) -> None:
    # 1. Signup + Onboarding
    r_otp = await api_client.post("/api/v1/auth/otp/request", json={"phone_e164": "+989127778899"})
    r_ver = await api_client.post(
        "/api/v1/auth/otp/verify",
        json={"phone_e164": "+989127778899", "otp_code": r_otp.json()["dev_otp_code"], "full_name": "Reza Tutor"},
    )
    headers = {"Authorization": f"Bearer {r_ver.json()['access_token']}"}

    await api_client.post(
        "/api/v1/agents/preply/onboarding",
        json={
            "target_language": "en",
            "native_language": "fa",
            "region_country": "Iran",
            "timezone": "Asia/Tehran",
            "is_native_speaker": False,
        },
        headers=headers,
    )

    # 2. Module 2: Safe Chat Reply Drafter (warns on student's WhatsApp push, produces safe replies)
    r_chat = await api_client.post(
        "/api/v1/agents/preply/chat/draft",
        json={
            "student_message": "Hi! Can we talk on WhatsApp? I need IELTS help.",
            "source_channel": "chrome_ext",
            "student_name": "Lukas",
        },
        headers=headers,
    )
    assert r_chat.status_code == 200
    chat_data = r_chat.json()
    assert chat_data["policy_check_passed"] is True
    assert len(chat_data["replies"]) == 3
    assert chat_data["quota_remaining"] == 7  # 8 Free Hook - 1
    assert any("خارج از پلتفرم" in w for w in chat_data["policy_warnings"])

    # 3. Module 2: Weekly External Funnel
    r_funnel = await api_client.get("/api/v1/agents/preply/funnel/weekly", headers=headers)
    assert r_funnel.status_code == 200
    assert len(r_funnel.json()["weekly_ideas"]) == 3

    # 4. Module 3: Student CRM + Trial Blueprint + 24h Follow-up
    r_st = await api_client.post(
        "/api/v1/agents/preply/students",
        json={"display_name": "Lukas", "goal_summary": "Job interview in Berlin", "cefr_level": "B1"},
        headers=headers,
    )
    assert r_st.status_code == 201
    student_id = r_st.json()["id"]

    r_bp = await api_client.post(
        "/api/v1/agents/preply/lessons/trial-blueprint",
        json={"student_id": student_id, "duration_minutes": 25},
        headers=headers,
    )
    assert r_bp.status_code == 200
    lesson_id = r_bp.json()["lesson_id"]
    assert len(r_bp.json()["blocks"]) == 3
    assert r_bp.json()["quota_remaining"] == 0  # Free Hook 1 monthly blueprint consumed

    r_fu = await api_client.post(
        f"/api/v1/agents/preply/lessons/{lesson_id}/followup",
        json={"tutor_notes": "Good vocabulary, struggles with past tense irregular verbs and confidence."},
        headers=headers,
    )
    assert r_fu.status_code == 200
    assert r_fu.json()["policy_check_passed"] is True
    assert "Lukas" in r_fu.json()["followup_message"]

    # 5. Module 3: Super Tutor Metrics Update & Evaluation
    r_st_upd = await api_client.put(
        "/api/v1/agents/preply/super-tutor",
        json={
            "lessons_90d": 42,
            "avg_rating": 4.9,
            "trial_conversion_pct": 58,
            "response_24h_pct": 94,
            "followup_24h_pct": 90,
            "classroom_usage_pct": 95,
            "unexcused_absences": 0,
            "trial_cancel_pct": 0,
            "regular_cancel_pct": 4,
        },
        headers=headers,
    )
    assert r_st_upd.status_code == 200
    st_out = r_st_upd.json()
    assert st_out["is_eligible_now"] is True
    assert st_out["overall_readiness_pct"] == 100
