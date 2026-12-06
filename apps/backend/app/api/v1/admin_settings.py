import hmac
import os
from pathlib import Path
import time

from fastapi import APIRouter, Header, HTTPException, status
from openai import AsyncOpenAI
from pydantic import BaseModel, Field

from app.core.config import get_settings

router = APIRouter(tags=["Admin Settings"])

# Resolve backend root `.env` reliably regardless of cwd
BACKEND_ROOT = Path(__file__).resolve().parents[3]
ENV_FILE_PATH = BACKEND_ROOT / ".env"


def _require_admin(x_admin_key: str | None) -> None:
    settings = get_settings()
    if not x_admin_key or not hmac.compare_digest(x_admin_key, settings.ADMIN_API_KEY):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="کلید ادمین نامعتبر است (Invalid admin API key)",
        )


def _mask_secret(value: str) -> str:
    if not value:
        return ""
    if len(value) <= 8:
        return "•" * len(value)
    return f"{value[:4]}{'•' * min(10, len(value) - 8)}{value[-4:]}"


def _write_env_updates(updates: dict[str, str]) -> None:
    """Safely upsert key=value pairs in backend `.env` preserving comments & other secrets."""
    lines: list[str] = []
    if ENV_FILE_PATH.exists():
        lines = ENV_FILE_PATH.read_text(encoding="utf-8").splitlines()

    remaining = dict(updates)
    new_lines: list[str] = []
    for line in lines:
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in line:
            new_lines.append(line)
            continue
        key = line.split("=", 1)[0].strip()
        if key in remaining:
            val = remaining.pop(key).replace("\r", "").replace("\n", "")
            new_lines.append(f"{key}={val}")
        else:
            new_lines.append(line)

    for key, val in remaining.items():
        clean_val = val.replace("\r", "").replace("\n", "")
        new_lines.append(f"{key}={clean_val}")

    tmp_path = ENV_FILE_PATH.with_suffix(".env.tmp")
    tmp_path.write_text("\n".join(new_lines) + "\n", encoding="utf-8")
    tmp_path.replace(ENV_FILE_PATH)

    # Sync process environment & invalidate cached settings immediately
    for key, val in updates.items():
        os.environ[key] = val.replace("\r", "").replace("\n", "")
    get_settings.cache_clear()


class AdminSettingsOut(BaseModel):
    app_env: str
    frontend_base_url: str

    arvan_base_url: str
    arvan_auth_prefix: str
    arvan_api_key_set: bool
    arvan_api_key_masked: str

    model_econ_strategy: str
    model_econ_fast: str
    model_econ_crm: str
    model_strong_strategy: str
    model_strong_fast: str
    model_strong_crm: str
    model_embedding: str
    model_stt: str

    zarinpal_sandbox: bool
    zarinpal_merchant_id_set: bool
    zarinpal_merchant_id_masked: str

    telegram_bot_token_set: bool
    telegram_bot_token_masked: str


class AdminSettingsUpdateRequest(BaseModel):
    app_env: str | None = Field(default=None, max_length=32)
    frontend_base_url: str | None = Field(default=None, max_length=256)

    arvan_base_url: str | None = Field(default=None, max_length=300)
    arvan_auth_prefix: str | None = Field(default=None, max_length=32)
    arvan_api_key: str | None = Field(default=None, max_length=512)

    model_econ_strategy: str | None = Field(default=None, max_length=120)
    model_econ_fast: str | None = Field(default=None, max_length=120)
    model_econ_crm: str | None = Field(default=None, max_length=120)
    model_strong_strategy: str | None = Field(default=None, max_length=120)
    model_strong_fast: str | None = Field(default=None, max_length=120)
    model_strong_crm: str | None = Field(default=None, max_length=120)
    model_embedding: str | None = Field(default=None, max_length=120)
    model_stt: str | None = Field(default=None, max_length=120)

    zarinpal_sandbox: bool | None = None
    zarinpal_merchant_id: str | None = Field(default=None, max_length=128)
    telegram_bot_token: str | None = Field(default=None, max_length=256)
    new_admin_api_key: str | None = Field(default=None, max_length=128)


class AdminSettingsSaveOut(BaseModel):
    saved_keys: list[str]
    admin_key_rotated: bool
    settings: AdminSettingsOut


class ArvanTestRequest(BaseModel):
    arvan_base_url: str | None = None
    arvan_api_key: str | None = None
    arvan_auth_prefix: str | None = None
    model_id: str | None = None


class ArvanTestOut(BaseModel):
    ok: bool
    mode: str
    model_tested: str
    base_url: str
    latency_ms: int
    reply_preview: str
    detail_fa: str


def _build_settings_out() -> AdminSettingsOut:
    s = get_settings()
    return AdminSettingsOut(
        app_env=s.APP_ENV,
        frontend_base_url=s.FRONTEND_BASE_URL,
        arvan_base_url=s.ARVAN_BASE_URL,
        arvan_auth_prefix=s.ARVAN_AUTH_PREFIX,
        arvan_api_key_set=bool(s.ARVAN_API_KEY),
        arvan_api_key_masked=_mask_secret(s.ARVAN_API_KEY),
        model_econ_strategy=s.MODEL_ECON_STRATEGY,
        model_econ_fast=s.MODEL_ECON_FAST,
        model_econ_crm=s.MODEL_ECON_CRM,
        model_strong_strategy=s.MODEL_STRONG_STRATEGY,
        model_strong_fast=s.MODEL_STRONG_FAST,
        model_strong_crm=s.MODEL_STRONG_CRM,
        model_embedding=s.MODEL_EMBEDDING,
        model_stt=s.MODEL_STT,
        zarinpal_sandbox=s.ZARINPAL_SANDBOX,
        zarinpal_merchant_id_set=bool(s.ZARINPAL_MERCHANT_ID),
        zarinpal_merchant_id_masked=_mask_secret(s.ZARINPAL_MERCHANT_ID),
        telegram_bot_token_set=bool(s.TELEGRAM_BOT_TOKEN),
        telegram_bot_token_masked=_mask_secret(s.TELEGRAM_BOT_TOKEN),
    )


@router.get("/admin/settings", response_model=AdminSettingsOut)
async def get_admin_settings(
    x_admin_key: str | None = Header(default=None),
) -> AdminSettingsOut:
    _require_admin(x_admin_key)
    return _build_settings_out()


@router.put("/admin/settings", response_model=AdminSettingsSaveOut)
async def update_admin_settings(
    payload: AdminSettingsUpdateRequest,
    x_admin_key: str | None = Header(default=None),
) -> AdminSettingsSaveOut:
    _require_admin(x_admin_key)

    updates: dict[str, str] = {}
    plain_map: list[tuple[str, str | None]] = [
        ("APP_ENV", payload.app_env),
        ("FRONTEND_BASE_URL", payload.frontend_base_url),
        ("ARVAN_BASE_URL", payload.arvan_base_url),
        ("ARVAN_AUTH_PREFIX", payload.arvan_auth_prefix),
        ("MODEL_ECON_STRATEGY", payload.model_econ_strategy),
        ("MODEL_ECON_FAST", payload.model_econ_fast),
        ("MODEL_ECON_CRM", payload.model_econ_crm),
        ("MODEL_STRONG_STRATEGY", payload.model_strong_strategy),
        ("MODEL_STRONG_FAST", payload.model_strong_fast),
        ("MODEL_STRONG_CRM", payload.model_strong_crm),
        ("MODEL_EMBEDDING", payload.model_embedding),
        ("MODEL_STT", payload.model_stt),
    ]
    for env_key, val in plain_map:
        if val is not None:
            cleaned = val.strip()
            if cleaned or env_key == "ARVAN_AUTH_PREFIX":
                updates[env_key] = cleaned

    if payload.zarinpal_sandbox is not None:
        updates["ZARINPAL_SANDBOX"] = "true" if payload.zarinpal_sandbox else "false"

    # Secrets: only overwrite when a non-empty value is explicitly supplied
    if payload.arvan_api_key and payload.arvan_api_key.strip():
        updates["ARVAN_API_KEY"] = payload.arvan_api_key.strip()
    if payload.zarinpal_merchant_id and payload.zarinpal_merchant_id.strip():
        updates["ZARINPAL_MERCHANT_ID"] = payload.zarinpal_merchant_id.strip()
    if payload.telegram_bot_token and payload.telegram_bot_token.strip():
        updates["TELEGRAM_BOT_TOKEN"] = payload.telegram_bot_token.strip()

    admin_rotated = False
    if payload.new_admin_api_key and payload.new_admin_api_key.strip():
        new_key = payload.new_admin_api_key.strip()
        if len(new_key) < 8:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="کلید جدید ادمین باید حداقل ۸ کاراکتر باشد",
            )
        updates["ADMIN_API_KEY"] = new_key
        admin_rotated = True

    if updates:
        _write_env_updates(updates)

    return AdminSettingsSaveOut(
        saved_keys=list(updates.keys()),
        admin_key_rotated=admin_rotated,
        settings=_build_settings_out(),
    )


@router.post("/admin/test-arvan", response_model=ArvanTestOut)
async def test_arvan_connection(
    payload: ArvanTestRequest,
    x_admin_key: str | None = Header(default=None),
) -> ArvanTestOut:
    _require_admin(x_admin_key)
    s = get_settings()

    base_url = (payload.arvan_base_url or s.ARVAN_BASE_URL or "").strip()
    api_key = (payload.arvan_api_key or s.ARVAN_API_KEY or "").strip()
    auth_prefix = (
        payload.arvan_auth_prefix
        if payload.arvan_auth_prefix is not None
        else s.ARVAN_AUTH_PREFIX
    ).strip()
    model_id = (payload.model_id or s.MODEL_ECON_FAST or "GPT-5-Nano").strip()

    if not api_key:
        return ArvanTestOut(
            ok=False,
            mode="dry_run",
            model_tested=model_id,
            base_url=base_url,
            latency_ms=0,
            reply_preview="",
            detail_fa="کلید API آروان‌کلاد هنوز وارد نشده است. سیستم فعلاً در حالت شبیه‌ساز (Mock) قرار دارد.",
        )

    if not base_url.startswith("http"):
        return ArvanTestOut(
            ok=False,
            mode="invalid_url",
            model_tested=model_id,
            base_url=base_url,
            latency_ms=0,
            reply_preview="",
            detail_fa="آدرس Base URL آروان‌کلاد باید با https:// شروع شود.",
        )

    headers: dict[str, str] = {}
    if auth_prefix:
        headers["Authorization"] = f"{auth_prefix} {api_key}"

    client = AsyncOpenAI(
        api_key=api_key,
        base_url=base_url,
        default_headers=headers or None,
        timeout=18.0,
    )

    t0 = time.perf_counter()
    try:
        resp = await client.chat.completions.create(
            model=model_id,
            messages=[
                {"role": "system", "content": "Reply with only two words: Veloa OK"},
                {"role": "user", "content": "ping"},
            ],
            max_tokens=16,
            temperature=0.0,
        )
        latency_ms = int((time.perf_counter() - t0) * 1000)
        reply = (resp.choices[0].message.content or "").strip() if resp.choices else ""
        return ArvanTestOut(
            ok=True,
            mode="live",
            model_tested=model_id,
            base_url=base_url,
            latency_ms=latency_ms,
            reply_preview=reply or "OK",
            detail_fa=f"اتصال زنده به آروان‌کلاد برقرار شد و مدل {model_id} ظرف {latency_ms} میلی‌ثانیه پاسخ داد.",
        )
    except Exception as exc:
        latency_ms = int((time.perf_counter() - t0) * 1000)
        err_msg = str(exc)
        return ArvanTestOut(
            ok=False,
            mode="error",
            model_tested=model_id,
            base_url=base_url,
            latency_ms=latency_ms,
            reply_preview="",
            detail_fa=f"خطا در اتصال به آروان‌کلاد: {err_msg[:260]}",
        )
