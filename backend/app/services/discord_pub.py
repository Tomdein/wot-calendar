import os
import asyncio
import redis.asyncio as redis

# REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

class DiscordPublisher:
    def __init__(self):
        self._redis = None

    async def connect(self):
        if self._redis is None:
            self._redis = await redis.Redis.from_url(REDIS_URL)

    async def disconnect(self):
        if self._redis is not None:
            self._redis = None

    async def publish_message(self, message: str):
        """Publish a plain message to Discord via Redis."""
        # await self.connect()
        await self._redis.publish("discord:messages", message)

    async def publish_reserve(self, type: str):
        """Publish a reserve to scheduler via Redis."""
        # await self.connect()
        await self._redis.publish("scheduler:reserves", type)

    async def publish_admin_request(self, request: str):
        """Publish an admin request to scheduler via Redis."""
        # await self.connect()
        await self._redis.publish("scheduler:admin", request)


# Global instance
publisher = DiscordPublisher()
