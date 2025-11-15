import asyncio
from datetime import datetime
import json

from .websocket_manager import ws_manager_general
from .discord_pubsub import discord_pubsub
from .scheduler_pubsub import scheduler_pubsub

class ServicesAvailability:
    def __init__(self):
        self.discord_bot_heartbeat: str | None = None
        self.scheduler_heartbeat: str | None = None
        self.task: asyncio.Task | None = None

    async def async_init(self):
        """Initialize the service with async operations."""
        await discord_pubsub.subscribe("discord_heartbeat", "discord:pong", self._handle_discord_pong)
        await scheduler_pubsub.subscribe("scheduler_heartbeat", "scheduler:pong", self._handle_scheduler_pong)
        self.task = asyncio.create_task(self._run_heartbeats())

    async def async_deinit(self):
        """Stop the service and cancel the heartbeat task."""
        if self.task:
            self.task.cancel()
            try:
                await self.task
            except asyncio.CancelledError:
                pass

    async def _run_heartbeats(self):
        await discord_pubsub.publish("discord:ping", {
            "timestamp": datetime.now().isoformat()
        })
        await scheduler_pubsub.publish("scheduler:ping", {
            "timestamp": datetime.now().isoformat()
        })
        await asyncio.sleep(10)

        # Send status, then ping and wait 30 seconds for reply
        while True:
            await ws_manager_general.broadcast(json.dumps({
                "type": "service_status",
                "discord_bot_heartbeat": self.discord_bot_heartbeat,
                "scheduler_heartbeat": self.scheduler_heartbeat
            }))

            self.discord_bot_heartbeat = None  # Reset heartbeat every 30 seconds
            self.scheduler_heartbeat = None  # Reset heartbeat every 30 seconds
            await discord_pubsub.publish("discord:ping", {
                "timestamp": datetime.now().isoformat()
            })
            await scheduler_pubsub.publish("scheduler:ping", {
                "timestamp": datetime.now().isoformat()
            })
            await asyncio.sleep(10)

    def _set_discord_bot_heartbeat(self, status: str | None):
        self.discord_bot_heartbeat = status

    def is_discord_bot_heartbeat(self) -> str | None:
        return self.discord_bot_heartbeat

    def _set_scheduler_heartbeat(self, status: str | None):
        self.scheduler_heartbeat = status

    def is_scheduler_heartbeat(self) -> str | None:
        return self.scheduler_heartbeat

    async def _handle_discord_pong(self, message):
        data = json.loads(message["data"])
        self._set_discord_bot_heartbeat(data["timestamp"])

    async def _handle_scheduler_pong(self, message):
        data = json.loads(message["data"])
        self._set_scheduler_heartbeat(data["timestamp"])

services_availability = ServicesAvailability()
