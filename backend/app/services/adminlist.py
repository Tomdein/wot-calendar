from pathlib import Path
import json
from typing import Set

from wot_calendar_config.backend import settings_backend

class AdminList:
    def __init__(self, admins_file: str):
        self.path = Path(admins_file)
        self._admins: Set[str] = set()
        self._superadmins: Set[str] = set()
        self.reload()


    def reload(self):
        admins: set[str] = set()
        superadmins: set[str] = set()
        if self.path.exists():
            try:
                if self.path.suffix.lower() == ".json":
                    data = json.loads(self.path.read_text())
                    for n in data.get("admins", []):
                        if isinstance(n, str) and n.strip():
                            admins.add(n.strip())
                    for n in data.get("superadmins", []):
                        if isinstance(n, str) and n.strip():
                            superadmins.add(n.strip())
                else:
                    raise ValueError("Unsupported admins file format")
            except Exception:
                raise ValueError("Failed to load admins file")

        self._admins = admins
        self._superadmins = superadmins


    def is_admin(self, nick: str) -> bool:
        return nick in self._admins

    def is_superadmin(self, nick: str) -> bool:
        return nick in self._superadmins


    @property
    def admins(self) -> set[str]:
        return set(self._admins)

admin_list = AdminList(settings_backend.admins_file)
