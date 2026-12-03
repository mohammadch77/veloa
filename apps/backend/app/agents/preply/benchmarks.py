from decimal import Decimal
from typing import Any

# Decoupled centralized market benchmarks (zero scraping from tutor browsers)
DEFAULT_MARKET_BENCHMARKS: list[dict[str, Any]] = [
    {
        "target_language": "en",
        "region_group": "mena_asia_non_native",
        "is_native_bucket": False,
        "niche_slug": "ielts_career_bridge",
        "entry_price_p25": Decimal("9.00"),
        "median_price_p50": Decimal("15.00"),
        "top_price_p90": Decimal("28.00"),
        "peak_utc_hours": [
            {"day": "Mon–Thu", "utc_range": "15:00–20:00", "demand": "high", "reason": "Europe & Middle East after-work peak"},
            {"day": "Fri–Sun", "utc_range": "08:00–14:00", "demand": "high", "reason": "Weekend intensive exam prep"},
            {"day": "Tue–Thu", "utc_range": "06:00–09:00", "demand": "medium", "reason": "East Asia & Gulf morning slots"},
        ],
        "winning_patterns": {
            "niches": [
                "IELTS Speaking & Band 7+ Strategy",
                "Business English for Tech & Remote Teams",
                "Confidence-First Conversation for Beginners (Also Speaks Bridge)",
            ],
            "headline_formula": "[Target Audience] English Coach | [Specific Outcome] + Clear Structured Roadmap",
        },
    },
    {
        "target_language": "en",
        "region_group": "global_native",
        "is_native_bucket": True,
        "niche_slug": "executive_fluency",
        "entry_price_p25": Decimal("16.00"),
        "median_price_p50": Decimal("26.00"),
        "top_price_p90": Decimal("48.00"),
        "peak_utc_hours": [
            {"day": "Mon–Thu", "utc_range": "14:00–21:00", "demand": "high", "reason": "EU & US East business professionals"},
            {"day": "Sat–Sun", "utc_range": "10:00–16:00", "demand": "high", "reason": "Weekend fluency & interview coaching"},
        ],
        "winning_patterns": {
            "niches": [
                "Executive Communication & Job Interview Mastery",
                "Accent Clarity & Natural Phrasal Fluency",
            ],
            "headline_formula": "Native English Coach | [Outcome] for [Professionals/Exams]",
        },
    },
    {
        "target_language": "de",
        "region_group": "global_non_native",
        "is_native_bucket": False,
        "niche_slug": "goethe_migration_bridge",
        "entry_price_p25": Decimal("10.00"),
        "median_price_p50": Decimal("17.00"),
        "top_price_p90": Decimal("32.00"),
        "peak_utc_hours": [
            {"day": "Mon–Fri", "utc_range": "14:00–19:30", "demand": "high", "reason": "Goethe A1-B2 candidates after work"},
            {"day": "Sat–Sun", "utc_range": "09:00–15:00", "demand": "high", "reason": "Intensive exam & Ausbildung prep"},
        ],
        "winning_patterns": {
            "niches": [
                "Goethe / Telc A1–B2 Exam & Relocation Prep",
                "German for Engineers & Healthcare Professionals",
            ],
            "headline_formula": "Structured German Coach (A1–B2) | Goethe Exam & Relocation Roadmap",
        },
    },
    {
        "target_language": "fr",
        "region_group": "global_non_native",
        "is_native_bucket": False,
        "niche_slug": "tef_tcf_migration",
        "entry_price_p25": Decimal("10.00"),
        "median_price_p50": Decimal("18.00"),
        "top_price_p90": Decimal("34.00"),
        "peak_utc_hours": [
            {"day": "Mon–Thu", "utc_range": "15:00–20:00", "demand": "high", "reason": "TEF/TCF Canada & DELF candidates"},
            {"day": "Sat–Sun", "utc_range": "10:00–16:00", "demand": "high", "reason": "Weekend speaking workshops"},
        ],
        "winning_patterns": {
            "niches": [
                "TEF / TCF Canada Express Entry Speaking",
                "DELF B1–B2 Structured Grammar & Conversation",
            ],
            "headline_formula": "TEF/TCF & Conversational French Coach | Step-by-Step A1–B2 Plan",
        },
    },
    {
        "target_language": "es",
        "region_group": "global_non_native",
        "is_native_bucket": False,
        "niche_slug": "conversational_dele",
        "entry_price_p25": Decimal("8.00"),
        "median_price_p50": Decimal("14.00"),
        "top_price_p90": Decimal("26.00"),
        "peak_utc_hours": [
            {"day": "Mon–Thu", "utc_range": "16:00–22:00", "demand": "high", "reason": "US & Europe evening learners"},
            {"day": "Sat–Sun", "utc_range": "12:00–18:00", "demand": "high", "reason": "Travel & conversational immersion"},
        ],
        "winning_patterns": {
            "niches": [
                "Practical Everyday Spanish for Travel & Relocation",
                "DELE A2–B2 Exam Preparation",
            ],
            "headline_formula": "Practical Spanish Tutor | Speak Confidently From Lesson 1",
        },
    },
    {
        "target_language": "fa",
        "region_group": "global_native",
        "is_native_bucket": True,
        "niche_slug": "heritage_conversational_persian",
        "entry_price_p25": Decimal("9.00"),
        "median_price_p50": Decimal("15.00"),
        "top_price_p90": Decimal("25.00"),
        "peak_utc_hours": [
            {"day": "Mon–Thu", "utc_range": "15:00–21:00", "demand": "high", "reason": "EU & North America diaspora / partners"},
            {"day": "Sat–Sun", "utc_range": "13:00–19:00", "demand": "high", "reason": "Weekend heritage & conversational lessons"},
        ],
        "winning_patterns": {
            "niches": [
                "Spoken Persian (Farsi) for Partners & Heritage Learners",
                "Modern Reading, Writing & Iranian Culture",
            ],
            "headline_formula": "Native Persian (Farsi) Tutor | Natural Spoken Farsi Without Overwhelm",
        },
    },
]


def lookup_benchmark(target_language: str, is_native_speaker: bool) -> dict[str, Any]:
    lang = target_language.strip().lower()[:2]
    for item in DEFAULT_MARKET_BENCHMARKS:
        if item["target_language"] == lang and item["is_native_bucket"] == is_native_speaker:
            return item
    for item in DEFAULT_MARKET_BENCHMARKS:
        if item["target_language"] == lang:
            return item
    # Generic fallback for any other language on Preply
    base_p25 = Decimal("14.00") if is_native_speaker else Decimal("9.00")
    base_p50 = Decimal("22.00") if is_native_speaker else Decimal("15.00")
    base_p90 = Decimal("38.00") if is_native_speaker else Decimal("26.00")
    return {
        "target_language": lang,
        "region_group": "global_dynamic",
        "is_native_bucket": is_native_speaker,
        "niche_slug": "structured_fluency_bridge",
        "entry_price_p25": base_p25,
        "median_price_p50": base_p50,
        "top_price_p90": base_p90,
        "peak_utc_hours": [
            {"day": "Mon–Thu", "utc_range": "15:00–20:00", "demand": "high", "reason": "Global evening learner peak"},
            {"day": "Sat–Sun", "utc_range": "10:00–16:00", "demand": "high", "reason": "Weekend structured sessions"},
        ],
        "winning_patterns": {
            "niches": [
                f"Structured {target_language.upper()} Conversation & Practical Fluency",
                f"Beginner-Friendly {target_language.upper()} With Clear Bridge Explanations",
            ],
            "headline_formula": "Structured Language Coach | Practical Conversation & Clear Weekly Plan",
        },
    }


def preply_commission_rate(cumulative_hours: int) -> float:
    """Verified Preply sliding commission tiers (excluding 100% trial lesson commission)."""
    if cumulative_hours <= 20:
        return 0.33
    if cumulative_hours <= 50:
        return 0.28
    if cumulative_hours <= 200:
        return 0.25
    if cumulative_hours <= 400:
        return 0.22
    return 0.18


def build_pricing_ladder(
    benchmark: dict[str, Any],
    current_reviews: int = 0,
) -> dict[str, Any]:
    """
    Computes 3-stage Preply pricing ladder factoring in Preply's 100% trial commission
    and sliding subscription commission (33% down to 18%).
    """
    p25 = float(benchmark["entry_price_p25"])
    p50 = float(benchmark["median_price_p50"])
    p90 = float(benchmark["top_price_p90"])

    step1 = round(p25, 0)
    step2 = round((p25 + p50) / 2.0, 0)
    step3 = round(p50 + (p90 - p50) * 0.35, 0)

    recommended_now = step1 if current_reviews < 3 else (step2 if current_reviews < 10 else step3)

    return {
        "recommended_entry_usd": recommended_now,
        "trial_commission_note": "Preply takes 100% commission on initial trial lessons; focus on converting >50% of trials into 28-day subscriptions.",
        "stages": [
            {
                "stage": "فاز ۱: شکستن قفل صفر (۰ تا ۳ ریویو)",
                "hourly_usd": step1,
                "preply_commission_pct": 33,
                "net_take_home_usd": round(step1 * (1 - 0.33), 2),
                "trigger": "تا زمان ثبت ۳ نظر ۵ ستاره و فعال‌سازی مومنتوم New Tutor Boost",
            },
            {
                "stage": "فاز ۲: رشد و تثبیت (۴ تا ۱۰ ریویو)",
                "hourly_usd": step2,
                "preply_commission_pct": 28,
                "net_take_home_usd": round(step2 * (1 - 0.28), 2),
                "trigger": "پس از رسیدن به ۴+ ریویو ۵ ستاره و عبور از ۲۰ ساعت تدریس",
            },
            {
                "stage": "فاز ۳: نرخ حرفه‌ای و Super Tutor (+۱۰ ریویو)",
                "hourly_usd": step3,
                "preply_commission_pct": 25,
                "net_take_home_usd": round(step3 * (1 - 0.25), 2),
                "trigger": "پس از تثبیت نرخ تبدیل Trial بالای ۵۰٪ و رسیدن به +۵۰ ساعت تدریس",
            },
        ],
    }
