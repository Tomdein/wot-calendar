import json
from math import ceil
from datetime import date, datetime, time, timedelta

import discord

from redis_pubsub import RedisPubSub
from bot_instance import bot
from database.database import get_db

from wot_calendar_config.discord_bot import settings_discord_bot

channel_id = settings_discord_bot.discord_channel_id


class DiscordPubSub(RedisPubSub):
    def __init__(self):
        super().__init__(settings_discord_bot.redis_url)

    async def async_init(self):
        await super().async_init()
        await self.subscribe("discord_heartbeat", "discord:ping", self._handle_discord_ping)
        await self.subscribe("discord_send_message", "discord:messages", self._handle_discord_message)

    async def publish_event_update(self, event: dict):
        await self.publish("discord:event_update", {
            "event": json.dumps(event)
        })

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
                if channel is None:
                    raise ValueError(f"Channel with ID {channel_id} not found")

                await channel.send(f"[Redis] {data}")

            elif data["type"] == "event":
                data = json.loads(message["data"])
                print("Received event from Redis:", data)

                event = json.loads(data["event"])
                print("Received event from Redis:", event)

                print("Channel ID:", channel_id, type(channel_id))

                if channel is None:
                    raise ValueError(f"Channel with ID {channel_id} not found")

                event_datetime = datetime.combine(date.fromisoformat(event["date"]), time(hour=int(event["time"].split(":")[0]), minute=int(event["time"].split(":")[1])))
                poll_duration = timedelta(hours=(ceil((event_datetime - datetime.today()) / timedelta(hours=1))))

                poll = discord.Poll(
                    question="Účast:",
                    duration=poll_duration,
                    multiple=False)
                poll.add_answer(text="Dojdu", emoji="✅")
                poll.add_answer(text="Nedojdu", emoji="❌")
                poll.add_answer(text="IDK", emoji="🤷")
                message = await channel.send(content=event["message"], poll=poll)

                async with get_db() as db:
                    await db.add_event(
                        wot_event_id=event["id"],
                        date=date.fromisoformat(event["date"]),
                        time=event["time"],
                        type=event["type"],
                        commander=event["commander"],
                        channel_id=channel.id,
                        guild_id=channel.guild.id if channel.guild else None,
                        discord_message_id=message.id,
                        discord_event_id=None
                    )

                await self.publish_event_update({
                    "event_id": event["id"],
                    "channel_id": channel.id,
                    "message_id": message.id,
                    "discord_message_id": message.id,
                })


# Global instance
discord_pubsub = DiscordPubSub()
