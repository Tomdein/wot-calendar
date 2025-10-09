import os
import redis.asyncio as redis
import discord

from dotenv import load_dotenv
load_dotenv()

from discord_pubsub import discord_pubsub
from handlers import commands as cmd_handlers, events as event_handlers, slash_commands as cmd_slash_handlers

from bot_instance import bot

TOKEN = os.getenv("DISCORD_TOKEN")
guild_id = int(os.getenv("DISCORD_GUILD_ID"))
print(f"Using Discord token: {TOKEN}\nUsing guild ID: {guild_id}")

@bot.event
async def on_ready():
    print(f"Bot logged in as {bot.user} (id: {bot.user.id})")

    # launch Redis listener
    await discord_pubsub.async_init()

    try:
        synced = await bot.tree.sync(guild=discord.Object(id=guild_id))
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
