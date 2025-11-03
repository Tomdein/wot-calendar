from typing import Annotated, List

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.database import get_db
from database import models
from database.schemas import backend as schemas_backend

from app.services.adminlist import admin_list

router = APIRouter(prefix="/users", tags=["Users"])

# ============================= USERS GETTERS ===============================
@router.get("/")
async def get_users(
    db: AsyncSession = Depends(get_db)
    ):
    """Get all users"""

    result = await db.execute(select(models.User))
    users = result.scalars().all()

    return {"status": "success", "data": [ {"id": user.id, "nick": user.nick} for user in users ]}

@router.get("/{user_id}")
async def get_user(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get a single user by ID"""

    result = await db.execute(select(models.User).where(models.User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {"status": "success", "data": {"id": user.id, "nick": user.nick}}

@router.get("/by_nick/{nick}")
async def get_user_by_nick(
    nick: str,
    db: AsyncSession = Depends(get_db)
):
    """Get a single user by nick"""

    result = await db.execute(select(models.User).where(models.User.nick == nick))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {"status": "success", "data": {"id": user.id, "nick": user.nick}}

# ============================= USERS CREATORS/UPDATERS ===============================
@router.post("/", status_code=201)
async def create_user(
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    payload: Annotated[schemas_backend.UserCreate, Body(..., embed=True, description="User creation payload")],
    db: AsyncSession = Depends(get_db)
):
    """Create a new user"""
    # Authorization
    if not admin_list.is_admin(auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can create users")

    # Check if user with the same nick already exists
    result = await db.execute(select(models.User).where(models.User.nick == payload.nick))
    existing_user = result.scalar_one_or_none()
    if existing_user:
        raise HTTPException(status_code=400, detail="User with this nick already exists")

    new_user = models.User(nick=payload.nick)
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    return {"status": "success", "data": {"id": new_user.id, "nick": new_user.nick}}

@router.patch("/{user_id}")
async def update_user(
    user_id: int,
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    payload: Annotated[schemas_backend.UserUpdate, Body(..., embed=True, description="User update payload")],
    db: AsyncSession = Depends(get_db)
):
    """Update an existing user"""
    # Authorization
    if not admin_list.is_admin(auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can update users")

    result = await db.execute(select(models.User).where(models.User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Check if new nick already exists (if changing nick)
    if payload.nick and payload.nick != user.nick:
        result = await db.execute(select(models.User).where(models.User.nick == payload.nick))
        existing_user = result.scalar_one_or_none()
        if existing_user:
            raise HTTPException(status_code=400, detail="User with this nick already exists")

    # Update user attributes
    if payload.nick:
        user.nick = payload.nick

    await db.commit()
    await db.refresh(user)

    return {"status": "success", "data": {"id": user.id, "nick": user.nick}}

@router.delete("/{user_id}", status_code=204)
async def delete_user(
    user_id: int,
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    db: AsyncSession = Depends(get_db)
):
    """Delete a user"""
    # Authorization
    if not admin_list.is_admin(auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can delete users")

    result = await db.execute(select(models.User).where(models.User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    await db.delete(user)
    await db.commit()

    return
