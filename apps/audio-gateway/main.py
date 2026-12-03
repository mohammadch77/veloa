"""
Dedicated Stateless-to-Stateful WebSocket Live Audio Gateway (Veloa Module 4).
Run separately from Core REST API on port 8001 so 1,000+ concurrent live 50-minute
audio streams scale horizontally without affecting web/chat/billing latency.

Run locally:
  PYTHONPATH=../backend uvicorn main:app --host 0.0.0.0 --port 8001
"""
import sys
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Reuse core Veloa backend engine & Redis atomic quota guard
BACKEND_ROOT = str(Path(__file__).resolve().parents[1] / "backend")
if BACKEND_ROOT not in sys.path:
    sys.path.insert(0, BACKEND_ROOT)

from app.api.v1.preply_live import router as live_router  # noqa: E402

app = FastAPI(
    title="Veloa Dedicated Live Audio Gateway",
    version="0.1.0",
    description="Dedicated WebSocket & Ephemeral Whisper STT Relay (Zero Audio Storage).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def gateway_health() -> dict[str, str]:
    return {"status": "ok", "service": "veloa-audio-gateway", "storage_policy": "zero_raw_audio"}


app.include_router(live_router, prefix="/api/v1")
