import pytest

from app.services.policy_guardrail import check_text_policy


@pytest.mark.parametrize(
    "safe_text",
    [
        "Hi! Book a 25-min trial lesson and we will build your 4-week IELTS speaking plan.",
        "I have taught over 150 hours since 2023 and focus on Business German A2-C1.",
        "سلام! در جلسه ۲۵ دقیقه‌ای سطح شما را می‌سنجیم و نقشه ۴ هفته‌ای می‌چینیم.",
    ],
)
def test_policy_guardrail_allows_safe_preply_messages(safe_text: str) -> None:
    res = check_text_policy(safe_text)
    assert res.passed is True
    assert res.violations == []
    assert res.sanitized_text == safe_text


@pytest.mark.parametrize(
    "unsafe_text,expected_rule",
    [
        ("Email me at teacher@example.com before booking", "NO_EMAIL"),
        ("Reach me at tutor [at] gmail [dot] com", "NO_EMAIL"),
        ("Join my link https://zoom.us/j/987654321", "NO_URL_OR_DOMAIN"),
        ("Check my channel t.me/english_with_sara", "NO_URL_OR_DOMAIN"),
        ("Call me on +98 912 345 6789 anytime", "NO_PHONE_NUMBER"),
        ("Message my Instagram @sara_english_pro", "NO_SOCIAL_HANDLE"),
        ("Let's move to WhatsApp and pay via PayPal", "NO_OFF_PLATFORM_REDIRECT"),
        ("بیا توی تلگرام یا واتساپ پیام بده خارج از سایت حساب کنیم", "NO_OFF_PLATFORM_REDIRECT"),
    ],
)
def test_policy_guardrail_blocks_forbidden_content(unsafe_text: str, expected_rule: str) -> None:
    res = check_text_policy(unsafe_text)
    assert res.passed is False
    rule_codes = {v.rule_code for v in res.violations}
    assert expected_rule in rule_codes
    assert "[BLOCKED_BY_POLICY]" in res.sanitized_text
