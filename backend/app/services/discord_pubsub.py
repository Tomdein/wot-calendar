from datetime import datetime
import json

from dotenv import load_dotenv
load_dotenv()

from .redis_pubsub import RedisPubSub
from .websocket_manager import ws_manager_general

class DiscordPubSub(RedisPubSub):
    def __init__(self):
        super().__init__()

    async def publish(self, channel: str, payload: dict):
        # await self.connect()
        await self._redis_client.publish(channel, json.dumps(payload))

    async def publish_ping(self):
        await self.publish("discord:ping", {
            "timestamp": datetime.now().isoformat()
        })

discord_pubsub = DiscordPubSub()
