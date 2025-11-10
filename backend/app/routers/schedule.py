import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

# from app import schemas, models
# from app.database import get_db
# from app.services.adminlist import admin_list
from app.services.scheduler_pubsub import scheduler_pubsub

import database.schemas.backend as schemas

router = APIRouter(prefix="/schedule", tags=["Scheduler"])

@router.get("/reserves-schedules", response_model=schemas.Response[dict])
async def get_reserves_schedules():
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

@router.post("/reload-schedules", response_model=schemas.Response[None])
async def reload_default_schedules(payload: dict):
    """
    Reload default schedules in scheduler
    Example body: { "force": true }
    """
    force = payload.get("force", False)

    await scheduler_pubsub.publish_admin_request(json.dumps({
        "type": "reload_schedules",
        "force": force
    }))

    return schemas.Response(status="success")
