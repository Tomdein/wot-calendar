import os
import json
import redis.asyncio as redis

from dotenv import load_dotenv
load_dotenv()

REDIS_URL = os.getenv("REDIS_URL")

class RedisPublisher:
    def __init__(self):
        self._redis = None

    async def connect(self):
        if self._redis is None:
            self._redis = await redis.Redis.from_url(REDIS_URL)

    async def publish(self, channel: str, payload: dict):
        await self.connect()
        await self._redis.publish(channel, json.dumps(payload))

    async def publish_wgapi_response(self, endpoint, response: str):
        await self.publish("wgapi:response", {
            "type": "response",
            "endpoint": endpoint,
            "response": response
        })

    async def publish_message(self, content: str):
        await self.publish("discord:messages", {
            "type": "message",
            "content": content
        })

    async def publish_event(self, title: str, description: str, url: str = None):
        await self.publish("discord:messages", {
            "type": "event",
            "title": title,
            "description": description,
            "url": url
        })

    async def publish_admin_response(self, response: str):
        await self.publish("scheduler:admin:response", {
            "type": "admin_response",
            "response": response
        })

publisher = RedisPublisher()
