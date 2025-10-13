import os
from functools import lru_cache

from config.common import SettingsCommon


class SettingsDiscordBot(SettingsCommon):

    discord_token: str | None = os.getenv("DISCORD_TOKEN")
    discord_app_id: int | None = int(os.getenv("DISCORD_APP_ID"))

    discord_guild_id: int | None = int(os.getenv("DISCORD_GUILD_ID"))
    discord_channel_id: int | None = int(os.getenv("DISCORD_CHANNEL_ID"))

@lru_cache()
def get_settings_discord_bot() -> SettingsDiscordBot:
    return SettingsDiscordBot()

settings_discord_bot = get_settings_discord_bot()
