from dotenv import load_dotenv
load_dotenv()

import os

import json
from pathlib import Path


class SettingsCommon():

    # PostgreSQL Database URL
    database_url: str = os.getenv("DATABASE_URL")

    # Redis URL
    redis_url: str = os.getenv("REDIS_URL")


## Example usage with caching
# @lru_cache()
# def get_settings() -> SettingsCommon:
#     return SettingsCommon()

# settings = get_settings()
