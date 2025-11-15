import asyncio
import redis.asyncio as redis
import json


class RedisPubSub:
    _listener_task = None
    _redis_client = None
    _pubsub = None

    def __init__(self, redis_url: str):
        self._redis_url = redis_url
        self._subscribers = {}

    async def async_init(self):
        """Initialize the async components. Must be called after creating the object."""
        if self._redis_client is None:
            self._redis_client = await redis.Redis.from_url(self._redis_url, decode_responses=True)

        self._pubsub = self._redis_client.pubsub()

        await self.start_listener()

    async def async_deinit(self):
        """Deinitialize the async components. Must be called before destroying the object."""
        await self.unsubscribe_all()
        await self.stop_listener()

        await self._redis_client.aclose()
        self._redis_client = None
        self._pubsub = None

    async def _listener_reset(self):
        """Reset the Redis listener to update subscriptions."""
        if self.listener_is_running():
            self._listener_task.cancel()
            self._listener_task = asyncio.create_task(self._redis_listener())

    async def subscribe(self, name: str, channel: str, callback: callable):
        """Subscribe to a Redis channel."""
        if channel not in self._subscribers:
            self._subscribers[channel] = []

        if name in [x[0] for x in self._subscribers[channel]]:
            raise ValueError(f"Already subscribed to {channel} in {name}")
            return

        self._subscribers[channel].append((name, callback))

        await self._pubsub.subscribe(channel)

        # Restart listener to update subscriptions
        await self._listener_reset()

    async def unsubscribe(self, name: str, channel: str):
        """Unsubscribe from a Redis channel."""
        if channel in self._subscribers:
            self._subscribers[channel] = [x for x in self._subscribers[channel] if x[0] != name]
            if not self._subscribers[channel]:
                del self._subscribers[channel]
                await self._pubsub.unsubscribe(channel)

        # Restart listener to update subscriptions
        await self._listener_reset()

    async def unsubscribe_all(self):
        """Unsubscribe all subscribers from all channels."""
        for channel in list(self._subscribers.keys()):
            await self._pubsub.unsubscribe(channel)
        self._subscribers.clear()

        await self._listener_reset()

    async def _redis_listener(self):
        """Listen for Redis pubsub messages and forward to a channel."""
        await self._pubsub.subscribe("rnd")  # Dummy subscribe to start the listener

        async for message in self._pubsub.listen():
            print("Redis message:", message)
            if message["type"] == "message":
                for channel, callbacks in self._subscribers.items():
                    if message["channel"] == channel:
                        for name, callback in callbacks:
                            try:
                                await callback(message)
                            except Exception as e:
                                print(f"Error in callback for {name}: {e}")

        raise RuntimeError("Redis listener has stopped. Should not happen.")

    async def start_listener(self):
        """Start the Redis listener in the background."""
        if self._listener_task is not None:
            raise RuntimeError("Listener already running")

        self._listener_task = asyncio.create_task(self._redis_listener())

    async def stop_listener(self):
        """Stop the Redis listener and close the connection."""
        if self.listener_is_running():
            self._listener_task.cancel()
            try:
                await self._listener_task
            except asyncio.CancelledError:
                pass

        self._listener_task = None

    def listener_is_running(self) -> bool:
        return self._listener_task is not None

    async def publish(self, channel: str, message: str | dict):
        """Publish a message to a Redis channel."""
        if isinstance(message, dict):
            message = json.dumps(message)
        await self._redis_client.publish(channel, message)
