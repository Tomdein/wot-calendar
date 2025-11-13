from . import root
from . import dev
from . import schedule
from . import teams
from . import users
from .events import root as events_root
from .events import edits as events_edits
from .events import event_types as events_types
from .management import events as management_events
from .management import ws as management_ws
from .ws import root as ws_root
from .ws import events as ws_events

# Make modules accessible as attributes
__all__ = ['root', 'events_root', 'events_edits', 'events_types', 'dev', 'management_events', 'management_ws', 'ws_root', 'ws_events', 'schedule', 'teams', 'users']
