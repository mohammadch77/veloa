import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.preply.live_copilot_service import (
    finalize_live_lesson,
    process_live_audio_chunk,
    process_live_utterance,
)
from app.core.database import AsyncSessionLocal, get_db
from app.core.redis_client import get_redis, get_redis_instance
from app.core.security import decode_access_token, get_current_user
from app.models.entities import User
from app.schemas.preply_live import (
    LiveAudioChunkRequest,
    LiveFinalizeRequest,
    LiveFinalizeResponse,
    LiveUtteranceRequest,
    LiveUtteranceResponse,
)

router = APIRouter(prefix="/agents/preply/live", tags=["Preply Agent — Module 4 Live Copilot"])


@router.post("/utterance", response_model=LiveUtteranceResponse)
async def live_utterance(
    payload: LiveUtteranceRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> LiveUtteranceResponse:
    res = await process_live_utterance(db, redis_client, current_user, payload)
    await db.commit()
    return res


@router.post("/audio-chunk", response_model=LiveUtteranceResponse)
async def live_audio_chunk(
    payload: LiveAudioChunkRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis = Depends(get_redis),
) -> LiveUtteranceResponse:
    res = await process_live_audio_chunk(db, redis_client, current_user, payload)
    await db.commit()
    return res


@router.post("/finalize", response_model=LiveFinalizeResponse)
async def live_finalize(
    payload: LiveFinalizeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> LiveFinalizeResponse:
    res = await finalize_live_lesson(db, current_user, payload)
    await db.commit()
    return res


@router.websocket("/ws")
async def live_copilot_websocket(websocket: WebSocket) -> None:
    """
    Real-time bidirectional WebSocket for Module 4 Live Class Copilot.
    Supports both:
      - {"type": "utterance", ...}   -> Free Web Speech API preview (0 Whisper cost)
      - {"type": "audio_chunk", ...} -> Pro Whisper-1 ephemeral chunk (Zero Audio Storage)
    """
    token = websocket.query_params.get("token", "")
    try:
        claims = decode_access_token(token)
        user_id = str(claims.get("sub", ""))
    except HTTPException:
        await websocket.close(code=4401)
        return

    await websocket.accept()
    redis_client = get_redis_instance()

    try:
        while True:
            msg = await websocket.receive_json()
            msg_type = msg.get("type")

            async with AsyncSessionLocal() as db:
                user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
                if user is None:
                    await websocket.close(code=4401)
                    return

                try:
                    if msg_type == "utterance":
                        req = LiveUtteranceRequest(**msg.get("payload", {}))
                        out = await process_live_utterance(db, redis_client, user, req)
                        await db.commit()
                        await websocket.send_json({"type": "whisper_cards", "data": out.model_dump()})
                    elif msg_type == "audio_chunk":
                        req = LiveAudioChunkRequest(**msg.get("payload", {}))
                        out = await process_live_audio_chunk(db, redis_client, user, req)
                        await db.commit()
                        await websocket.send_json({"type": "whisper_cards", "data": out.model_dump()})
                    elif msg_type == "ping":
                        await websocket.send_json({"type": "pong"})
                    else:
                        await websocket.send_json({"type": "error", "detail": f"Unsupported message type: {msg_type}"})
                except HTTPException as exc:
                    await websocket.send_json({"type": "error", "status_code": exc.status_code, "detail": exc.detail})
    except WebSocketDisconnect:
        # Immediately releases ephemeral session memory upon disconnect
        return
