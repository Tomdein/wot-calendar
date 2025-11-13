import os
from functools import lru_cache

from config.common import SettingsCommon

class SettingsDatabase(SettingsCommon):
    # Event types list file for DB initialization
    init_event_types_file: str | None = os.getenv("INIT_EVENT_TYPES_FILE")


@lru_cache()
def get_settings_database() -> SettingsDatabase:
    return SettingsDatabase()

settings_database = get_settings_database()
