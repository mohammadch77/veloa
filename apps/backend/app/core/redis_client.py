from collections.abc import AsyncGenerator
import fakeredis.aioredis
import redis.asyncio as aioredis

from app.core.config import get_settings

_redis_client: aioredis.Redis | None = None


def get_redis_instance() -> aioredis.Redis:
    global _redis_client
    if _redis_client is None:
        settings = get_settings()
        if settings.REDIS_URL.startswith("memory://"):
            _redis_client = fakeredis.aioredis.FakeRedis(decode_responses=True)
        else:
            _redis_client = aioredis.from_url(settings.REDIS_URL, decode_responses=True)
    return _redis_client


async def get_redis() -> AsyncGenerator[aioredis.Redis, None]:
    yield get_redis_instance()
