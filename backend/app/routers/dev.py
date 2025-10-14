import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

# from app import schemas, models
# from app.database import get_db
# from app.services.adminlist import admin_list
from app.services.discord_pubsub import discord_pubsub

router = APIRouter(prefix="/dev", tags=["Development"])

@router.post("/discord/send")
async def send_discord_message(payload: dict):
    """
    Publishes a message to Discord via Redis PubSub.
    Example body: { "message": "Hello from backend 🚀" }
    """
    message = payload.get("message", "")
    if not message:
        return {"error": "Message cannot be empty"}

    await discord_pubsub.publish_message(message)
    return {"status": "Message published"}

@router.post("/discord/ping")
async def send_discord_ping(payload: dict):
    """
    Publishes a ping message to Discord via Redis PubSub.
    """
    print("Publishing ping")
    await discord_pubsub.publish_ping()
    return {"status": "Ping published"}

@router.post("/scheduler/create")
async def create_scheduler_reserve(payload: dict):
    """
    Example body: { "type": "aaa" }
    """
    type = payload.get("type", "")
    if not type:
        return {"error": "Type cannot be empty"}

    print("Publishing reserve", payload)
    await discord_pubsub.publish_reserve(json.dumps(payload))
    return {"status": "Reserve published"}

@router.get("/scheduler/reserves-default-schedules")
async def get_reserves_default_schedules():
    """Get default reserve schedules JSON for frontend"""
    import json
    import os

    # Path to the scheduler default schedules file
    scheduler_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "scheduler", "default_reserve_schedule.json")

    try:
        if not os.path.exists(scheduler_path):
            return {"error": f"Default schedule file not found: {scheduler_path}"}

        with open(scheduler_path, "r", encoding="utf-8") as f:
            schedule_data = json.load(f)

        return {"status": "success", "data": schedule_data}
    except Exception as e:
        return {"status": "error", "message": f"Failed to load default schedules: {e}"}
