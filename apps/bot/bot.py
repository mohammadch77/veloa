"""
Veloa Telegram Companion Bot (Preply Agent — Modules 2 & 3).
Connects tutor's unique Telegram ID to Veloa Backend, drafts policy-safe replies
when the tutor is away from desktop, and generates 24h post-trial follow-ups.
"""
import asyncio
import logging

import httpx
from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command
from aiogram.types import InlineKeyboardButton, InlineKeyboardMarkup, Message
from pydantic_settings import BaseSettings, SettingsConfigDict


class BotSettings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    TELEGRAM_BOT_TOKEN: str = ""
    VELOA_API_BASE_URL: str = "http://localhost:8000/api/v1"


settings = BotSettings()
dp = Dispatcher()

# In-memory session map for local dev (move to Redis in production deployment)
_user_tokens: dict[int, str] = {}


def _auth_headers(tg_user_id: int) -> dict[str, str] | None:
    token = _user_tokens.get(tg_user_id)
    if not token:
        return None
    return {"Authorization": f"Bearer {token}"}


@dp.message(Command("start"))
async def cmd_start(message: Message) -> None:
    await message.answer(
        "👋 به **بات همراه ولوا (Veloa Copilot)** خوش آمدید!\n\n"
        "با این بات می‌توانید:\n"
        "• پیام شاگرد Preply را بفرستید و زیر ۳ ثانیه ۳ پاسخ ایمن و آماده کپی بگیرید\n"
        "• با دستور `/boost` تست ۷۲ ساعته خود را فعال کنید\n"
        "• با دستور `/followup <lesson_id> <یادداشت>` برنامه مطالعاتی ۲۴ ساعته بسازید\n\n"
        "برای اتصال حساب وب‌اپ ولوا، دستور زیر را بفرستید:\n"
        "`/link <JWT_TOKEN>`",
        parse_mode="Markdown",
    )


@dp.message(Command("link"))
async def cmd_link(message: Message) -> None:
    if not message.from_user or not message.text:
        return
    parts = message.text.strip().split(maxsplit=1)
    if len(parts) < 2:
        await message.answer("لطفاً توکن خود را بعد از دستور وارد کنید:\n`/link YOUR_TOKEN`", parse_mode="Markdown")
        return

    token = parts[1].strip()
    tg_id = str(message.from_user.id)

    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(
            f"{settings.VELOA_API_BASE_URL}/auth/channels/link",
            json={"channel_type": "telegram", "external_id": f"tg_{tg_id}"},
            headers={"Authorization": f"Bearer {token}"},
        )

    if resp.status_code == 200:
        _user_tokens[message.from_user.id] = token
        await message.answer(
            "✅ حساب تلگرام شما با موفقیت به **Veloa** متصل شد!\n"
            "حالا هر زمان پیام شاگردی را اینجا بفرستید، پاسخ‌های ایمن را فوری آماده می‌کنم.\n"
            "برای فعال‌سازی تست ۷۲ ساعته، `/boost` را بفرستید."
        )
    elif resp.status_code == 409:
        await message.answer("⚠️ این حساب تلگرام قبلاً به یک اکانت دیگر در ولوا متصل شده است.")
    else:
        await message.answer(f"❌ خطا در اتصال حساب ({resp.status_code}): توکن را بررسی کنید.")


@dp.message(Command("boost"))
async def cmd_boost(message: Message) -> None:
    if not message.from_user:
        return
    headers = _auth_headers(message.from_user.id)
    if not headers:
        await message.answer("ابتدا با `/link <TOKEN>` حساب خود را متصل کنید.", parse_mode="Markdown")
        return

    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(
            f"{settings.VELOA_API_BASE_URL}/entitlements/activate-72h-boost",
            json={"agent_code": "preply_tutor", "use_whisper_preview": False},
            headers=headers,
        )

    if resp.status_code == 200:
        await message.answer(
            "🚀 **بوست ۷۲ ساعته شما فعال شد!**\n"
            "• ۱ برنامه مطالعاتی کامل ۲۴ ساعته\n"
            "• ۱۰ دقیقه دموی دستیار زنده سر کلاس در افزونه کروم\n"
            "• هدیه ۷۲ ساعته: با فعال‌سازی اشتراک ماهانه ماژول ۲+۳، کل ماژول ۱ رایگان باز می‌شود.",
            parse_mode="Markdown",
        )
    else:
        detail = resp.json().get("detail", "خطا در فعال‌سازی")
        await message.answer(f"⚠️ {detail}")


@dp.message(Command("followup"))
async def cmd_followup(message: Message) -> None:
    if not message.from_user or not message.text:
        return
    headers = _auth_headers(message.from_user.id)
    if not headers:
        await message.answer("ابتدا با `/link <TOKEN>` حساب خود را متصل کنید.", parse_mode="Markdown")
        return

    parts = message.text.strip().split(maxsplit=2)
    if len(parts) < 3:
        await message.answer("فرمت صحیح:\n`/followup <LESSON_ID> <یادداشت کوتاه جلسه>`", parse_mode="Markdown")
        return

    lesson_id, notes = parts[1], parts[2]
    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(
            f"{settings.VELOA_API_BASE_URL}/agents/preply/lessons/{lesson_id}/followup",
            json={"tutor_notes": notes},
            headers=headers,
        )

    if resp.status_code == 200:
        data = resp.json()
        await message.answer(
            f"✅ **پیام پیگیری ۲۴ ساعته آماده ارسال در Preply:**\n\n"
            f"```\n{data['followup_message']}\n```\n"
            f"📝 **تکلیف پیشنهادی:** {data['homework_plan']}",
            parse_mode="Markdown",
        )
    else:
        await message.answer(f"❌ خطا ({resp.status_code}): {resp.text[:200]}")


@dp.message(F.text)
async def handle_student_message_draft(message: Message) -> None:
    if not message.from_user or not message.text or message.text.startswith("/"):
        return
    headers = _auth_headers(message.from_user.id)
    if not headers:
        await message.answer("برای تولید پاسخ ایمن، ابتدا حساب خود را با `/link <TOKEN>` متصل کنید.", parse_mode="Markdown")
        return

    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(
            f"{settings.VELOA_API_BASE_URL}/agents/preply/chat/draft",
            json={"student_message": message.text, "source_channel": "telegram_bot"},
            headers=headers,
        )

    if resp.status_code != 200:
        detail = resp.json().get("detail", "سهمیه پیام تمام شده یا خطا رخ داده است.")
        await message.answer(f"⚠️ {detail}")
        return

    data = resp.json()
    warning_block = ""
    if data.get("policy_warnings"):
        warning_block = "⚠️ " + "\n⚠️ ".join(data["policy_warnings"]) + "\n\n"

    replies_text = []
    for opt in data["replies"][:2]:
        replies_text.append(f"*{opt['label']}*\n```\n{opt['text']}\n```")

    kb = InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(text="✔ تایید ایمنی Preply", callback_data="noop_safe"),
                InlineKeyboardButton(
                    text=f"سهمیه باقی‌مانده: {data['quota_remaining']}",
                    callback_data="noop_quota",
                ),
            ]
        ]
    )
    await message.answer(
        f"{warning_block}🛡️ **پاسخ‌های ایمن آماده کپی (روی متن بزنید تا کپی شود):**\n\n"
        + "\n\n".join(replies_text),
        parse_mode="Markdown",
        reply_markup=kb,
    )


async def main() -> None:
    if not settings.TELEGRAM_BOT_TOKEN:
        raise RuntimeError("TELEGRAM_BOT_TOKEN is not set in apps/bot/.env")
    logging.basicConfig(level=logging.INFO)
    bot = Bot(token=settings.TELEGRAM_BOT_TOKEN)
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
