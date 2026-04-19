from typing import Annotated, List
from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.database import get_db
from database.models import EventTypes
from database.schemas.backend import EventTypeCreate, EventTypeResponse, EventTypeUpdate, Response, Auth
from wot_calendar_config.backend import settings_backend

from app.services.userlist import user_list

router = APIRouter(prefix="/events", tags=["Event Types"])

# ---- Event types ----
@router.get("/event-types", response_model=Response[List[EventTypeResponse]])
async def get_event_types(
    auth: Annotated[Auth, Body(..., embed=True, description="Nickname of the user performing the action")] = None,
    includeDeleted: bool = Query(False, description="Include deleted event types"),
    db: AsyncSession = Depends(get_db)):
    """Get all event types with full metadata (name, color, image, etc.)."""

    stmt1 = select(EventTypes)
    statement = stmt1.where(EventTypes.deleted == False)  # noqa: E712
    if includeDeleted:
        if auth is not None and user_list.is_superadmin(nick=auth.nick) is False:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action."
            )
        statement = stmt1

    result = await db.execute(statement)
    event_types = result.scalars().all()

    event_types_schema = [EventTypeResponse.model_validate(et) for et in event_types]
    return Response(status="success", data=event_types_schema)

@router.get("/event-types/{type_id}", response_model=Response[EventTypeResponse])
async def get_event_type(
    type_id: int,
    auth: Annotated[Auth, Body(..., embed=True, description="Nickname of the user performing the action")] = None,
    includeDeleted: bool = Query(False, description="Include deleted event types"),
    db: AsyncSession = Depends(get_db)):
    """Get a specific event type by ID."""

    stmt1 = select(EventTypes).where(EventTypes.id == type_id)
    statement = stmt1.where(EventTypes.deleted == False)  # noqa: E712

    if includeDeleted:
        if auth is not None and user_list.is_superadmin(nick=auth.nick) is False:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action."
            )
        statement = stmt1

    result = await db.execute(statement)
    event_type = result.scalar_one_or_none()

    if not event_type:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Event type with id {type_id} not found"
        )

    event_type_schema = EventTypeResponse.model_validate(event_type)
    return Response(status="success", data=event_type_schema)

@router.post("/event-types", response_model=Response[EventTypeResponse])
async def create_event_type(
    auth: Annotated[Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    payload: Annotated[EventTypeCreate, Body(..., embed=True)],
    db: AsyncSession = Depends(get_db)):
    """Create a new event type."""
    if user_list.is_admin(nick=auth.nick) is False:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to perform this action."
        )

    new_event_type = EventTypes(**payload.model_dump())
    if new_event_type.image_url is None or new_event_type.image_url.strip() == "":
        new_event_type.image_url = settings_backend.default_event_type_image_url

    db.add(new_event_type)
    await db.commit()
    await db.refresh(new_event_type)

    event_type_schema = EventTypeResponse.model_validate(new_event_type)
    return Response(status="success", data=event_type_schema)

@router.patch("/event-types/{type_id}", response_model=Response[EventTypeResponse])
async def update_event_type(
    type_id: int,
    auth: Annotated[Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    payload: Annotated[EventTypeUpdate, Body(..., embed=True)],
    db: AsyncSession = Depends(get_db)):
    """Update an existing event type."""
    if user_list.is_admin(nick=auth.nick) is False:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to perform this action."
        )

    result = await db.execute(select(EventTypes).where(EventTypes.id == type_id))
    event_type = result.scalar_one_or_none()

    if not event_type:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Event type with id {type_id} not found"
        )

    for key, value in payload.model_dump().items():
        setattr(event_type, key, value)

    db.add(event_type)
    await db.commit()
    await db.refresh(event_type)

    event_type_schema = EventTypeResponse.model_validate(event_type)
    return Response(status="success", data=event_type_schema)

@router.delete("/event-types/{type_id}", response_model=Response[None])
async def delete_event_type(
    type_id: int,
    auth: Annotated[Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    db: AsyncSession = Depends(get_db)):
    """Delete an event type."""
    if user_list.is_admin(nick=auth.nick) is False:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to perform this action."
        )

    result = await db.execute(select(EventTypes).where(EventTypes.id == type_id))
    event_type = result.scalar_one_or_none()

    if not event_type:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Event type with id {type_id} not found"
        )

    event_type.deleted = True

    await db.commit()
    await db.refresh(event_type)

    return Response(status="success", data=None)
