from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.v1.admin_settings import router as admin_settings_router
from app.api.v1.auth import router as auth_router
from app.api.v1.billing import router as billing_router
from app.api.v1.dashboards import router as dashboards_router
from app.api.v1.entitlements import router as entitlements_router
from app.api.v1.preply_chat_crm import router as preply_chat_crm_router
from app.api.v1.preply_live import router as preply_live_router
from app.api.v1.preply_profile import router as preply_profile_router
from app.core.config import get_settings
from app.core.database import engine

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Safe additive schema guard for password, referral_code, and Veloa Token Wallet
    async with engine.begin() as conn:
        await conn.execute(
            text("ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255)")
        )
        await conn.execute(
            text("ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code VARCHAR(32)")
        )
        await conn.execute(
            text("ALTER TABLE users ADD COLUMN IF NOT EXISTS token_balance INTEGER NOT NULL DEFAULT 120")
        )
        await conn.execute(
            text("ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_model_tier VARCHAR(20) NOT NULL DEFAULT 'economic'")
        )
        await conn.execute(
            text("ALTER TABLE usage_ledger ADD COLUMN IF NOT EXISTS veloa_tokens_charged INTEGER NOT NULL DEFAULT 0")
        )
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="0.1.0",
    description="Veloa Multi-Agent Platform Core — Preply Tutor Copilot & Future Verticals",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["System"])
async def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "platform": "veloa",
        "env": settings.APP_ENV,
    }


app.include_router(admin_settings_router, prefix="/api/v1")
app.include_router(dashboards_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(entitlements_router, prefix="/api/v1")
app.include_router(billing_router, prefix="/api/v1")
app.include_router(preply_profile_router, prefix="/api/v1")
app.include_router(preply_chat_crm_router, prefix="/api/v1")
app.include_router(preply_live_router, prefix="/api/v1")
