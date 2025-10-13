import os

from pydantic import Field
from pydantic_settings import BaseSettings
from functools import lru_cache
import json
from pathlib import Path
from typing import Union

from dotenv import load_dotenv
load_dotenv()


class Settings(BaseSettings):
    # CORS
    cors_allow_origins: Union[str, list[str]] = Field(default="*")

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "extra": "ignore"
    }

    def get_cors_origins_list(self) -> list[str]:
        """Convert CORS origins to list format"""
        if isinstance(self.cors_allow_origins, str):
            if self.cors_allow_origins == "*":
                return ["*"]
            return [origin.strip() for origin in self.cors_allow_origins.split(',') if origin.strip()]
        return self.cors_allow_origins

    # PostgreSQL Database URL
    database_url: str = os.getenv("DATABASE_URL")

    # Admin list file
    admins_file: str = os.getenv("ADMINS_FILE")

    # Discord webhook configuration
    discord_webhook_url: str | None = os.getenv("DISCORD_WEBHOOK_URL")
    discord_guild_id: str | None = os.getenv("DISCORD_GUILD_ID")
    discord_channel_id: str | None = os.getenv("DISCORD_CHANNEL_ID")

    # Event types list file or default list
    event_types_file: str | None = os.getenv("EVENT_TYPES_FILE")

    @property
    def event_types(self) -> list[str]:
        if self.event_types_file:
            p = Path(self.event_types_file)
            if p.exists():
                with p.open("r", encoding="utf_8") as f:
                    try:
                        data = json.load(f)
                        if isinstance(data, dict) and "types" in data:
                            return [str(t) for t in data["types"]]
                    except Exception:
                        pass
        # Fallback default types
        return [
            "Operation",
            "Meeting",
            "Tournament",
            "Stream",
            "Other",
        ]


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()