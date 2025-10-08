import os
import json
from datetime import datetime

from redis_pubsub import RedisPubSub
from bot_instance import bot

class DiscordPubSub(RedisPubSub):
    def __init__(self):
        super().__init__()

    async def async_init(self):
        await super().async_init()
        await self.subscribe("discord_heartbeat", "discord:ping", self._handle_discord_ping)
        await self.subscribe("discord_heartbeat", "discord:messages", self._handle_discord_message)

    async def publish_pong(self):
        await self.publish("discord:pong", {
            "timestamp": datetime.now().isoformat()
        })

    async def _handle_discord_ping(self, message):
        await self.publish_pong()

    async def _handle_discord_message(self, message):
        data = json.loads(message["data"])
        print("Received message from Redis:", data)
        channel_id = int(os.getenv("DISCORD_CHANNEL_ID", "1415483772295581758"))
        channel = bot.get_channel(channel_id)
        if channel:
            await channel.send(f"[Redis] {data}")

# Global instance
discord_pubsub = DiscordPubSub()
