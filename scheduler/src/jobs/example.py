from services.scheduler_pubsub import scheduler_pubsub

async def say_hello():
    await scheduler_pubsub.publish_message("👋 Hello from the scheduler!")
