from . import root
from . import legacy
from . import events
from . import dev
from .management import events as management_events
from .management import ws as management_ws
from .ws import events as ws_events
from .ws import schedule as ws_schedule

# Make modules accessible as attributes
__all__ = ['root', 'legacy', 'events', 'dev', 'management_events', 'management_ws', 'ws_events', 'ws_schedule']