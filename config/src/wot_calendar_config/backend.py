import os
from functools import lru_cache
from typing import Union

from pydantic import Field
from pydantic_settings import BaseSettings

from .common import SettingsCommon


class SettingsBackend(BaseSettings, SettingsCommon):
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

    # Admin list file
    admins_file: str = os.getenv("ADMINS_FILE")

    default_event_type_image_url: str = Field(default="/emblem_195x195.png")


@lru_cache()
def get_settings_backend() -> SettingsBackend:
    return SettingsBackend()

settings_backend = get_settings_backend()
