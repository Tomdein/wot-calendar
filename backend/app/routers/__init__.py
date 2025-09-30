from . import root
from . import legacy
from . import events
from . import dev
from .ws import events as ws_events
from .ws import schedule as ws_schedule

# Make modules accessible as attributes
__all__ = ['root', 'legacy', 'events', 'dev', 'ws_events', 'ws_schedule']