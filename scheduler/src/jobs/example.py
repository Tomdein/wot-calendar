import asyncio
from services.redis_pub import sheduler_publisher

async def say_hello():
    await sheduler_publisher.publish_message("👋 Hello from the scheduler!")
