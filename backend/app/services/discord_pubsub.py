import json
from datetime import date, datetime

from .redis_pubsub import RedisPubSub
from .websocket_manager import ws_manager_general


from wot_calendar_config.backend import settings_backend

def json_serialize_date(obj):
    """JSON serializer for objects not serializable by default json code"""

    if isinstance(obj, (datetime, date)):
        return obj.isoformat()
    raise TypeError ("Type %s not serializable" % type(obj))

class DiscordPubSub(RedisPubSub):
    def __init__(self):
        super().__init__(settings_backend.redis_url)

    async def publish_discord_message(self, message: str):
        await self.publish("discord:messages", {
            "type": "message",
            "message": message
        })

    async def publish_discord_event(self, event: dict):
        print("Publishing event to Discord:", event)
        await self.publish("discord:messages", {
            "type": "event",
            "event": json.dumps(event, default=json_serialize_date)
        })

    async def publish_ping(self):
        await self.publish("discord:ping", {
            "timestamp": datetime.now().isoformat()
        })

discord_pubsub = DiscordPubSub()
