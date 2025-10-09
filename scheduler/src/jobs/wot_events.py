from services.scheduler_pubsub import scheduler_pubsub

async def remind_event():
    await scheduler_pubsub.publish_event(
        title="⚔️ World of Tanks Clan Battle",
        description="Reminder: Battle starts at 19:00 CET!",
        url="https://worldoftanks.eu"
    )
