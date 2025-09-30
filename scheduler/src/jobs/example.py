import asyncio
from services.redis_pub import publisher

async def say_hello():
    await publisher.publish_message("👋 Hello from the scheduler!")
