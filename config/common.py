from dotenv import load_dotenv
load_dotenv()

import os

from pydantic import Field
from pydantic_settings import BaseSettings
from functools import lru_cache
import json
from pathlib import Path
from typing import Union


class SettingsCommon():

    # PostgreSQL Database URL
    database_url: str = os.getenv("DATABASE_URL")

    # Redis URL
    redis_url: str = os.getenv("REDIS_URL")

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


## Example usage with caching
# @lru_cache()
# def get_settings() -> SettingsCommon:
#     return SettingsCommon()

# settings = get_settings()
