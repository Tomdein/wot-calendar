# Set PYTHONPATH from .env file
from dotenv import load_dotenv
load_dotenv(override=True)

import os
import sys
sys.path.append(os.getenv("PYTHONPATH"))


import discord

from discord_pubsub import discord_pubsub
from handlers import commands as cmd_handlers, events as event_handlers, slash_commands as cmd_slash_handlers

from wot_calendar_config.discord_bot import settings_discord_bot
from database.database import init_db

from bot_instance import bot
from generate_invite import print_oauth_url

print("Starting bot...")
print_oauth_url()

print(f"Using Discord token: {settings_discord_bot.discord_token}\nUsing guild ID: {settings_discord_bot.discord_guild_id}")

@bot.event
async def on_ready():
    print(f"Bot logged in as {bot.user} (id: {bot.user.id})")

    # Initialize database
    await init_db()
    print("Database initialized")

    # launch Redis listener
    await discord_pubsub.async_init()

    try:
        synced = await bot.tree.sync(guild=discord.Object(id=settings_discord_bot.discord_guild_id))
        print(f"Synced {len(synced)} commands to the guild.")
    except Exception as e:
        print(f"Failed to sync commands: {e}")


# Register custom handlers
cmd_handlers.register(bot)
event_handlers.register(bot)
cmd_slash_handlers.register(bot)

def run():
    bot.run(settings_discord_bot.discord_token)


if __name__ == "__main__":
    run()
