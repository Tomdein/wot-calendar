from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from config.backend import settings_backend

from database.database import get_db
from database import models
import database.schemas.backend as schemas

from app.services.adminlist import admin_list

router = APIRouter(prefix="/management/events", tags=["Events Management"])

# ---- Events ----
@router.get("/", response_model=List[schemas.EventOut])
async def list_events(
    start: date = Query(..., description="Start date inclusive (YYYY-MM-DD)"),
    end: date = Query(..., description="End date inclusive (YYYY-MM-DD)"),
    db: AsyncSession = Depends(get_db),
):
    if end < start:
        raise HTTPException(status_code=400, detail="end must be >= start")

    result = await db.execute(
        select(models.Event)
        .filter(models.Event.date >= start, models.Event.date <= end)
        .order_by(models.Event.date.asc())
    )
    rows = result.scalars().all()
    return [schemas.EventOut.model_validate(r) for r in rows]

def get_image_url(event_type: str) -> Optional[str]:
    if event_type == "Šarvátky (SH10)":
        return "/bg-stronghold.jpg"
    elif event_type == "Šarvátky (SH8)":
        return "/bg-stronghold.jpg"
    elif event_type == "Ofenzívy":
        return "/bg-advances.png"
    return None

@router.post("/", response_model=schemas.EventOut, status_code=201)
async def create_event(payload: schemas.EventCreate, db: AsyncSession = Depends(get_db)):
# Authorization
    if not admin_list.is_admin(payload.nick):
        raise HTTPException(status_code=403, detail="Only admins can create events")

    # Validate type
    if payload.type not in settings_backend.event_types:
        raise HTTPException(status_code=400, detail="Unknown event type")

    # Enforce at most 1 event per date
    result = await db.execute(select(models.Event).filter(models.Event.date == payload.date))
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=409, detail="There is already an event for this date")

    # Persist event without discord_url first
    event = models.Event(
        date=payload.date,
        time=payload.time,
        type=payload.type,
        commander=payload.commander,
        created_by=payload.nick,
        created_at=payload.timestamp,
        message=payload.message,
        discord_url=None,
        image_url=None,
    )
    event.image_url = get_image_url(payload.type)

    db.add(event)
    await db.commit()
    await db.refresh(event)

    return schemas.EventOut.model_validate(event)

@router.put("/{event_id}", response_model=schemas.EventOut)
async def update_event(event_id: int, event_update: schemas.EventUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.Event).filter(models.Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    # Update only fields that are provided
    update_data = event_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(event, field, value)

    event.last_modified_by = event_update.nick
    event.last_modified_at = event_update.timestamp

    event.image_url = get_image_url(event.type)

    await db.commit()
    await db.refresh(event)
    return schemas.EventOut.model_validate(event)


@router.delete("/{event_id}", status_code=204)
async def delete_event(event_id: int, nick: str, db: AsyncSession = Depends(get_db)):
    if not admin_list.is_admin(nick):
        raise HTTPException(status_code=403, detail="Only admins can delete events")

    result = await db.execute(select(models.Event).filter(models.Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    await db.delete(event)
    await db.commit()
    return None
