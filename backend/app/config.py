from pydantic import Field
from pydantic_settings import BaseSettings
from functools import lru_cache
import json
from pathlib import Path


class Settings(BaseSettings):
    # CORS
    cors_allow_origins: list[str] = Field(default_factory=lambda: ["*"])

    # SQLite file
    sqlite_path: str = "./events.db"

    # Admin list file
    admins_file: str = "./admins.json"

    # Discord webhook configuration
    discord_webhook_url: str | None = "https://discord.com/api/webhooks/1415484601517867018/FcR2jJTM-wXSbvN1UYOEFgA5VDJIHqs_2bTwSte1HH64kpV_eiygdtWLsrFd-wGg_k1S" # e.g. https://discord.com/api/webhooks/...
    discord_guild_id: str | None = "1415483771557380158"
    discord_channel_id: str | None = "1415485097716617286"

    # Event types list file or default list
    event_types_file: str | None = "./app/static/event_types.json"

    class Config:
        env_file = ".env"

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