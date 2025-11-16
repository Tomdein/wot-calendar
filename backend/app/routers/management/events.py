import asyncio
from datetime import date, datetime
from typing import Annotated, List, Optional
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, cast, Date

from wot_calendar_config.backend import settings_backend

from database.database import get_db
from database import models
import database.schemas.backend as schemas

from app.services.userlist import user_list
from app.services.websocket_manager import ws_manager_events
from app.services.discord_pubsub import discord_pubsub

router = APIRouter(prefix="/management/legacy", tags=["Legacy Management Events"])

# ---- Post event to Discord ----
@router.post("/events/{event_id}/post_to_discord", response_model=schemas.Response[schemas.EventResponse])
async def post_event_to_discord(
        event_id: int,
        background_tasks: BackgroundTasks,
        auth: Annotated[schemas.Auth, Body(..., description="Nickname of the user performing the action")],
        db: AsyncSession = Depends(get_db)
    ):
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can create events")

    result = await db.execute(select(models.Event).filter(models.Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    if event.discord_url:
        raise HTTPException(status_code=400, detail="Event already posted to Discord")

    if not event.message:
        raise HTTPException(status_code=400, detail="Event message is empty, cannot post to Discord")

    asyncio.create_task(discord_pubsub.publish_discord_event(schemas.EventResponse.model_validate(event).model_dump()))
    # print("Discord jump URL:", jump_url)
    # if not jump_url:
    #     raise HTTPException(status_code=500, detail="Failed to post event to Discord")

    # event.discord_url = jump_url
    # db.commit()
    # db.refresh(event)


    # background_tasks.add_task(
    #     ws_manager_events.broadcast_events_update,
    #     schemas.EventResponse.model_validate(event).model_dump()
    # )

    # return schemas.DiscordPostResult(jump_url=jump_url)
    return schemas.Response(status="success", data=schemas.EventResponse.model_validate(event))

# ---- Events ----
@router.get("/events/", response_model=schemas.Response[List[schemas.EventResponse]])
async def list_events(
    start: date = Query(..., description="Start date inclusive (YYYY-MM-DD)"),
    end: date = Query(..., description="End date inclusive (YYYY-MM-DD)"),
    db: AsyncSession = Depends(get_db),
):
    if end < start:
        raise HTTPException(status_code=400, detail="end must be >= start")

    result = await db.execute(
        select(models.Event)
        .filter(models.Event.event_at >= start, models.Event.event_at <= end)
        .order_by(models.Event.event_at.asc())
    )
    rows = result.scalars().all()

    events_schema = [schemas.EventResponse.model_validate(r) for r in rows]
    return schemas.Response(status="success", data=events_schema)

def get_image_url(event_type: str) -> Optional[str]:
    if event_type == "Šarvátky (SH10)":
        return "/bg-stronghold.jpg"
    elif event_type == "Šarvátky (SH8)":
        return "/bg-stronghold.jpg"
    elif event_type == "Ofenzívy":
        return "/bg-advances.png"
    return None

@router.post("/events/", response_model=schemas.Response[schemas.EventResponse], status_code=201)
async def create_event(
    event_create: schemas.EventCreate,
    auth: Annotated[schemas.Auth, Body(..., description="Nickname of the user performing the action")],
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can create events")

    # Validate type
    if event_create.type not in settings_backend.event_types:
        raise HTTPException(status_code=400, detail="Unknown event type")

    # Enforce at most 1 event per date
    result = await db.execute(select(models.Event).filter(cast(models.Event.event_at, Date) == event_create.event_at.date()))
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=409, detail="There is already an event for this date")

    # Create an edit history entry
    event_edit = models.EventEditHistory(
        wot_event_id=event.id,
        edited_at=datetime.now(),
        edited_by=auth.nick,
        changes=event_create.model_dump()
    )
    await db.add(event_edit)
    await db.commit()
    await db.refresh(event_edit)

    event.created_eventEdit_id = event_edit.id

    # Persist event without discord_url first
    event = models.Event(
        date=event_create.date,
        time=event_create.time,
        type=event_create.type,
        commander=event_create.commander,
        created_by=auth.nick,
        created_at=event_create.timestamp,
        message=event_create.message,
        discord_url=None,
        image_url=None,
    )
    event.image_url = get_image_url(event_create.type)

    db.add(event)
    await db.commit()
    await db.refresh(event)

    # Add background task to broadcast the update
    background_tasks.add_task(
        ws_manager_events.broadcast_events_update,
        schemas.EventResponse.model_validate(event).model_dump()
    )

    return schemas.Response(status="success", data=schemas.EventResponse.model_validate(event))

@router.put("/events/{event_id}", response_model=schemas.Response[schemas.EventResponse])
async def update_event(
    event_id: int,
    event_update: schemas.EventUpdate,
    auth: Annotated[schemas.Auth, Body(..., description="Nickname of the user performing the action")],
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can update events")

    result = await db.execute(select(models.Event).filter(models.Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    # Create an edit history entry
    event_edit = models.EventEditHistory(
        wot_event_id=event.id,
        edited_at=datetime.now(),
        edited_by=auth.nick,
        changes=event_update.model_dump()
    )
    await db.add(event_edit)
    await db.commit()
    await db.refresh(event_edit)

    event.last_modified_eventEdit_id = event_edit.id

    # Update only fields that are provided
    update_data = event_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(event, field, value)

    event.image_url = get_image_url(event.type)

    await db.commit()
    await db.refresh(event)

    # Add background task to broadcast the update
    background_tasks.add_task(
        ws_manager_events.broadcast_events_update,
        schemas.EventResponse.model_validate(event).model_dump()
    )

    return schemas.Response(status="success", data=schemas.EventResponse.model_validate(event))


@router.delete("/events/{event_id}", status_code=204)
async def delete_event(
    event_id: int,
    auth: Annotated[schemas.Auth, Body(..., description="Nickname of the user performing the action")],
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can delete events")

    result = await db.execute(select(models.Event).filter(models.Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    await db.delete(event)
    await db.commit()

    # Add background task to broadcast the deletion
    background_tasks.add_task(
        ws_manager_events.broadcast_events_delete,
        event_id
    )

    return None
