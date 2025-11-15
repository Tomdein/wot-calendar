import os
from functools import lru_cache

from .common import SettingsCommon


class SettingsScheduler(SettingsCommon):
    pass

@lru_cache()
def get_settings_scheduler() -> SettingsScheduler:
    return SettingsScheduler()

settings_scheduler = get_settings_scheduler()
