from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.database import get_db
from database.models import EventTypes
from database.schemas.backend import EventTypeResponse, Response
from wot_calendar_config.backend import settings_backend

router = APIRouter(prefix="/events", tags=["Event Types"])

# ---- Event types ----
@router.get("/event-types", response_model=Response[List[EventTypeResponse]])
async def get_event_types(db: AsyncSession = Depends(get_db)):
    """Get all event types with full metadata (name, color, image, etc.)."""
    result = await db.execute(select(EventTypes))
    event_types = result.scalars().all()

    event_types_schema = [EventTypeResponse.model_validate(et) for et in event_types]
    return Response(status="success", data=event_types_schema)

@router.get("/event-types/{type_id}", response_model=Response[EventTypeResponse])
async def get_event_type(type_id: int, db: AsyncSession = Depends(get_db)):
    """Get a specific event type by ID."""
    result = await db.execute(select(EventTypes).where(EventTypes.id == type_id))
    event_type = result.scalar_one_or_none()

    if not event_type:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Event type with id {type_id} not found"
        )

    event_type_schema = EventTypeResponse.model_validate(event_type)
    return Response(status="success", data=event_type_schema)