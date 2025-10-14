from functools import lru_cache

from config.common import SettingsCommon

@lru_cache()
def get_settings_database() -> SettingsCommon:
    return SettingsCommon()

settings_database = get_settings_database()
