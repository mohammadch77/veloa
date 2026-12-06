from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "Veloa Platform API"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "change-this-in-production-min-32-chars-secret-key"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Infrastructure
    DATABASE_URL: str = "postgresql+asyncpg://veloa:veloa_dev_password@localhost:5432/veloa"
    REDIS_URL: str = "redis://localhost:6379/0"

    # ArvanCloud AI Gateway (OpenAI-compatible)
    ARVAN_BASE_URL: str = "https://your-gateway-domain.arvancloud.ir/v1"
    ARVAN_API_KEY: str = ""
    ARVAN_AUTH_PREFIX: str = "apikey"

    # Confirmed ArvanCloud Model Bazaar IDs
    MODEL_ECON_STRATEGY: str = "DeepSeek-V4.1-Flash"
    MODEL_ECON_FAST: str = "GPT-5-Nano"
    MODEL_ECON_CRM: str = "DeepSeek-V4-Flash"

    MODEL_STRONG_STRATEGY: str = "Claude-Sonnet-5.5"
    MODEL_STRONG_FAST: str = "Claude-Haiku-5.5"
    MODEL_STRONG_CRM: str = "Gemini-2.5-Pro"

    MODEL_EMBEDDING: str = "Bge-m3"
    MODEL_STT: str = "Whisper-1"

    # Free Hook & 72h Trial defaults
    FREE_HOOK_CHAT_QUOTA_MONTHLY: int = 8
    FREE_HOOK_TRIAL_BLUEPRINTS_MONTHLY: int = 1
    TRIAL_72H_STUDY_PLANS: int = 1
    TRIAL_72H_BROWSER_AUDIO_SECONDS: int = 600  # 10 min free Web Speech API preview
    TRIAL_72H_WHISPER_SECONDS: int = 180  # 3 min optional verified Whisper preview

    # Payment Gateways, Telegram Companion & Admin Analytics
    ZARINPAL_MERCHANT_ID: str = ""
    ZARINPAL_SANDBOX: bool = True
    TELEGRAM_BOT_TOKEN: str = ""
    FRONTEND_BASE_URL: str = "http://localhost:3000"
    ADMIN_API_KEY: str = "veloa-dev-admin-key"


@lru_cache
def get_settings() -> Settings:
    return Settings()
