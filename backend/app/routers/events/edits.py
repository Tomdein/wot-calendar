from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.database import get_db
from database.models import EventEditHistory
from database.schemas.backend import EventEditResponse, Response
from wot_calendar_config.backend import settings_backend

router = APIRouter(prefix="/events/edits", tags=["Event Edits"])

# ---- Event edit ----
@router.get("/{id}", response_model=Response[EventEditResponse])
async def get_event_edit(id: int, db: AsyncSession = Depends(get_db)):
    """Get a specific event edit by ID."""
    result = await db.execute(select(EventEditHistory).where(EventEditHistory.id == id))
    event_edit = result.scalar_one_or_none()

    if not event_edit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Event edit with id {id} not found"
        )

    event_edit_schema = EventEditResponse.model_validate(event_edit)
    return Response(status="success", data=event_edit_schema)