from dotenv import load_dotenv
load_dotenv()

import os
from functools import lru_cache


class Settings():
    # PostgreSQL Database URL
    database_url: str = os.getenv("DATABASE_URL")

    # Discord webhook configuration
    discord_token: str | None = os.getenv("DISCORD_TOKEN")
    discord_app_id: int | None = int(os.getenv("DISCORD_APP_ID"))

    discord_guild_id: int | None = int(os.getenv("DISCORD_GUILD_ID"))
    discord_channel_id: int | None = int(os.getenv("DISCORD_CHANNEL_ID"))

    redis_url: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")

@lru_cache()
def get_settings() -> Settings:
    return Settings()

settings = get_settings()
