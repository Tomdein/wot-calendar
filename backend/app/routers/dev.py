import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

# from app import schemas, models
# from app.database import get_db
# from app.services.adminlist import admin_list
from app.services.discord_pubsub import discord_pubsub
import database.schemas.backend as schemas

router = APIRouter(prefix="/dev", tags=["Development"])

@router.post("/discord/send", response_model=schemas.Response[None])
async def send_discord_message(payload: dict):
    """
    Publishes a message to Discord via Redis PubSub.
    Example body: { "message": "Hello from backend 🚀" }
    """
    message = payload.get("message", "")
    if not message:
        return schemas.Response(status="error", message="Message cannot be empty")

    await discord_pubsub.publish_message(message)

    return schemas.Response(status="success", message="Message published")

@router.post("/discord/ping")
async def send_discord_ping(payload: dict):
    """
    Publishes a ping message to Discord via Redis PubSub.
    """
    print("Publishing ping")
    await discord_pubsub.publish_ping()

    return schemas.Response(status="success", message="Ping published")

@router.post("/scheduler/create", response_model=schemas.Response[None])
async def create_scheduler_reserve(payload: dict):
    """
    Example body: { "type": "aaa" }
    """
    type = payload.get("type", "")
    if not type:
        return schemas.Response(status="error", message="Type cannot be empty")

    print("Publishing reserve", payload)
    await discord_pubsub.publish_reserve(json.dumps(payload))

    return schemas.Response(status="success", message="Reserve published")

@router.get("/scheduler/reserves-default-schedules", response_model=schemas.Response[dict])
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

        return schemas.Response(status="success", data=schedule_data)

    except Exception as e:
        return schemas.Response(status="error", message=f"Failed to load default schedules: {e}")
