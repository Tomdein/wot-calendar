import os
import json
from math import ceil
from datetime import date, datetime, time, timedelta

import discord

from redis_pubsub import RedisPubSub
from bot_instance import bot

from dotenv import load_dotenv
load_dotenv()
channel_id = int(os.getenv("DISCORD_CHANNEL_ID"))

class DiscordPubSub(RedisPubSub):
    def __init__(self):
        super().__init__()

    async def async_init(self):
        await super().async_init()
        await self.subscribe("discord_heartbeat", "discord:ping", self._handle_discord_ping)
        await self.subscribe("discord_send_message", "discord:messages", self._handle_discord_message)

    async def publish_pong(self):
        await self.publish("discord:pong", {
            "timestamp": datetime.now().isoformat()
        })

    async def _handle_discord_ping(self, message):
        await self.publish_pong()

    async def _handle_discord_message(self, message):
        channel = bot.get_channel(channel_id)

        if message["type"] == "message":
            data = json.loads(message["data"])

            if data["type"] == "message":
                print("Received message from Redis:", data)
                if channel:
                    await channel.send(f"[Redis] {data}")

            elif data["type"] == "event":
                data = json.loads(message["data"])
                print("Received event from Redis:", data)

                event = json.loads(data["event"])
                print("Received event from Redis:", event)
                if channel:
                    event_datetime = datetime.combine(date.fromisoformat(event["date"]), time(hour=int(event["time"].split(":")[0]), minute=int(event["time"].split(":")[1])))
                    poll_duration = timedelta(hours=(ceil((event_datetime - datetime.today()) / timedelta(hours=1))))

                    poll = discord.Poll(
                        question="Účast:",
                        duration=poll_duration,
                        multiple=False)
                    poll.add_answer(text="Dojdu", emoji="✅")
                    poll.add_answer(text="Nedojdu", emoji="❌")
                    poll.add_answer(text="IDK", emoji="🤷")
                    await channel.send(content=event["message"], poll=poll)

# Global instance
discord_pubsub = DiscordPubSub()
