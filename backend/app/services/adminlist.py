from pathlib import Path
import json
from typing import Set


class AdminList:
    def __init__(self, admins_file: str):
        self.path = Path(admins_file)
        self._admins: Set[str] = set()
        self.reload()


    def reload(self):
        admins: set[str] = set()
        if self.path.exists():
            try:
                if self.path.suffix.lower() == ".json":
                    data = json.loads(self.path.read_text())
                    for n in data.get("admins", []):
                        if isinstance(n, str) and n.strip():
                            admins.add(n.strip())
                else:
                    for line in self.path.read_text().splitlines():
                        line = line.strip()
                        if line and not line.startswith("#"):
                            admins.add(line)
            except Exception:
                pass
        self._admins = admins


    def is_admin(self, nick: str) -> bool:
        return nick in self._admins


    @property
    def admins(self) -> set[str]:
        return set(self._admins)