from datetime import datetime
from app.services.redis_pubsub import RedisPubSub

from wot_calendar_config.scheduler import settings_scheduler

class SchedulerPubSub(RedisPubSub):
    def __init__(self):
        super().__init__(settings_scheduler.redis_url)

    async def publish_message(self, message: str):
        """Publish a plain message to Discord via Redis."""
        await self.publish("discord:messages", message)

    async def publish_reserve(self, type: str):
        """Publish a reserve to scheduler via Redis."""
        await self.publish("scheduler:reserves", type)

    async def publish_admin_request(self, request: str):
        """Publish an admin request to scheduler via Redis."""
        await self.publish("scheduler:admin", request)

    async def publish_ping(self):
        await self.publish("scheduler:ping", {
            "timestamp": datetime.now().isoformat()
        })

# Global instance
scheduler_pubsub = SchedulerPubSub()
