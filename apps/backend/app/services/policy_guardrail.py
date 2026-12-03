from dataclasses import dataclass, field
import re


@dataclass(frozen=True)
class PolicyViolation:
    rule_code: str
    description: str
    matched_snippet: str


@dataclass(frozen=True)
class PolicyCheckResult:
    passed: bool
    violations: list[PolicyViolation] = field(default_factory=list)
    sanitized_text: str = ""


# Deterministic regex patterns enforcing Preply Terms of Service & Chat Moderation safety
_RULES: list[tuple[str, str, re.Pattern[str]]] = [
    (
        "NO_EMAIL",
        "Email addresses are forbidden before trial payment on Preply.",
        re.compile(
            r"(?i)\b[a-z0-9._%+-]+\s*(?:@|\[\s*at\s*\]|\(\s*at\s*\))\s*[a-z0-9.-]+\s*(?:\.|\[\s*dot\s*\]|\(\s*dot\s*\))\s*[a-z]{2,}\b"
        ),
    ),
    (
        "NO_URL_OR_DOMAIN",
        "External links and domains are forbidden in Preply profiles and pre-trial chats.",
        re.compile(
            r"(?i)\b(?:https?://|www\.|t\.me/|wa\.me/|instagram\.com/|zoom\.us/|meet\.google\.com/|linktr\.ee/|bit\.ly/)[^\s]+"
        ),
    ),
    (
        "NO_PHONE_NUMBER",
        "Phone numbers are forbidden before trial payment on Preply.",
        re.compile(
            r"(?<!\w)(?:\+?\d{1,3}[\s.\-()]*)?(?:\(?\d{2,4}\)?[\s.\-]*){2,4}\d{3,4}(?!\w)"
        ),
    ),
    (
        "NO_SOCIAL_HANDLE",
        "Social media handles (@username) are forbidden in pre-trial chats.",
        re.compile(r"(?<!\w)@[a-zA-Z0-9_]{3,32}\b"),
    ),
    (
        "NO_OFF_PLATFORM_REDIRECT",
        "Redirecting students to external messaging apps or off-platform payments violates Preply policy.",
        re.compile(
            r"(?i)\b(?:whatsapp|whats\s*app|telegram|skype|wechat|viber|paypal|venmo|zelle|wise\s+transfer|"
            r"pay\s+(?:me\s+)?(?:outside|directly|off[\s-]?platform)|dm\s+me\s+on|text\s+me\s+at|"
            r"واتساپ|واتس\s*اپ|تلگرام|شماره\s*تماس|شماره\s*تلفن|پرداخت\s*مستقیم|خارج\s*از\s*(?:سایت|پریپلی))\b"
        ),
    ),
]


def check_text_policy(text: str, agent_code: str = "preply_tutor") -> PolicyCheckResult:
    """
    Deterministic Policy Guardrail:
    Scans tutor profile text or chat drafts and blocks any contact info,
    external links, or off-platform payment cues.
    """
    if not text:
        return PolicyCheckResult(passed=True, violations=[], sanitized_text="")

    violations: list[PolicyViolation] = []
    sanitized = text

    for rule_code, description, pattern in _RULES:
        for match in pattern.finditer(text):
            snippet = match.group(0).strip()
            # Avoid false positives on harmless short numbers like "25-50" or "2026"
            if rule_code == "NO_PHONE_NUMBER":
                digits_only = re.sub(r"\D", "", snippet)
                if len(digits_only) < 8:
                    continue
            violations.append(
                PolicyViolation(
                    rule_code=rule_code,
                    description=description,
                    matched_snippet=snippet,
                )
            )
            sanitized = sanitized.replace(snippet, "[BLOCKED_BY_POLICY]")

    return PolicyCheckResult(
        passed=len(violations) == 0,
        violations=violations,
        sanitized_text=sanitized,
    )
