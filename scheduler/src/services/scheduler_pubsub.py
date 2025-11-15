from datetime import datetime

from services.redis_pubsub import RedisPubSub

from wot_calendar_config.scheduler import settings_scheduler

class SchedulerPubSub(RedisPubSub):
    from services.redis_sub import _handle_wgapi_query, _handle_schedule_reserve, _handle_admin_request

    def __init__(self):
        super().__init__(settings_scheduler.redis_url)

    async def async_init(self):
        await super().async_init()
        await self.subscribe("scheduler_heartbeat", "scheduler:ping", self._handle_scheduler_ping)
        await self.subscribe("wgapi_query", "wgapi:query", self._handle_wgapi_query)
        await self.subscribe("schedule_reserves", "scheduler:reserves", self._handle_schedule_reserve)
        await self.subscribe("admin_requests", "scheduler:admin", self._handle_admin_request)

    async def publish_wgapi_response(self, endpoint, response: str):
        await self.publish("wgapi:response", {
            "type": "response",
            "endpoint": endpoint,
            "response": response
        })

    async def publish_discord_message(self, content: str):
        await self.publish("discord:messages", {
            "type": "message",
            "content": content
        })

    async def publish_discord_event(self, title: str, description: str, url: str = None):
        await self.publish("discord:messages", {
            "type": "event",
            "title": title,
            "description": description,
            "url": url
        })

    async def publish_admin_response(self, response: str):
        await self.publish("scheduler:admin:response", {
            "type": "admin_response",
            "response": response
        })

    async def publish_pong(self):
        await self.publish("scheduler:pong", {
            "timestamp": datetime.now().isoformat()
        })

    async def _handle_scheduler_ping(self, message):
        await self.publish_pong()

# Global instance
scheduler_pubsub = SchedulerPubSub()
