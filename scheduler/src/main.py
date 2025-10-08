import json
import asyncio

from scheduler import scheduler
from jobs import example, wot_events
from scheduler.src.services.scheduler_pubsub import scheduler_pubsub

async def main():
    await scheduler_pubsub.async_init()

    # Add jobs
    # scheduler.add_job(example.say_hello, "interval", seconds=30)
    scheduler.add_job(wot_events.remind_event, "cron", hour=18, minute=0)

    scheduler.start()

    print("Scheduler started")

    try:
        # asyncio.get_event_loop().run_forever()

        # Keep the event loop running
        while True:
            await asyncio.sleep(1)
    except (KeyboardInterrupt, SystemExit):
        pass
    finally:
        scheduler.shutdown()
        print("Scheduler shut down")

if __name__ == "__main__":
    asyncio.run(main())
