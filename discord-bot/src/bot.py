import os
import asyncio
import redis.asyncio as redis
import discord
from discord.ext import commands

from dotenv import load_dotenv
load_dotenv()

from handlers import commands as cmd_handlers, events as event_handlers, slash_commands as cmd_slash_handlers

TOKEN = os.getenv("DISCORD_TOKEN")
print("Using Discord token:", TOKEN)
# REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379")
REDIS_URL = os.getenv("REDIS_URL")

intents = discord.Intents.default()
intents.message_content = True
# intents.guilds = True
# intents.members = True
intents.messages = True

bot = commands.Bot(command_prefix="!", intents=intents)
# tree = discord.app_commands.CommandTree(bot)


async def redis_listener():
    """Listen for Redis pubsub messages and forward to a channel."""
    redis_client = redis.Redis.from_url(REDIS_URL)
    pubsub = redis_client.pubsub()
    await pubsub.subscribe("discord:messages")

    async for message in pubsub.listen():
        print("Redis message:", message)
        if message["type"] == "message":
            payload = message["data"].decode('utf-8')
            channel_id = int(os.getenv("DISCORD_CHANNEL_ID", "1415483772295581758"))
            channel = bot.get_channel(channel_id)
            if channel:
                await channel.send(f"[Redis] {payload}")


@bot.event
async def on_ready():
    print(f"✅ Bot logged in as {bot.user} (id: {bot.user.id})")
    # launch Redis listener
    asyncio.create_task(redis_listener())

    try:
        synced = await bot.tree.sync(guild=discord.Object(id=1415483771557380158))
        print(f"Synced {len(synced)} commands to the guild.")
    except Exception as e:
        print(f"Failed to sync commands: {e}")


# Register custom handlers
cmd_handlers.register(bot)
event_handlers.register(bot)
cmd_slash_handlers.register(bot)

def run():
    bot.run(TOKEN)


if __name__ == "__main__":
    run()
