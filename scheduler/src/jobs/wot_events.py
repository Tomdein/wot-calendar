from services.redis_pub import sheduler_publisher

async def remind_event():
    await sheduler_publisher.publish_event(
        title="⚔️ World of Tanks Clan Battle",
        description="Reminder: Battle starts at 19:00 CET!",
        url="https://worldoftanks.eu"
    )
