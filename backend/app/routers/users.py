from typing import Annotated, List

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.database import get_db
from database import models
from database.schemas import backend as schemas_backend

from app.services.userlist import user_list

router = APIRouter(prefix="/users", tags=["Users"])

# ============================= USERS GETTERS ===============================
@router.get("/", response_model=schemas_backend.Response[List[schemas_backend.UserResponse]])
async def get_users(
    db: AsyncSession = Depends(get_db)
    ):
    """Get all users"""

    result = await db.execute(select(models.User))
    users = result.scalars().all()

    return schemas_backend.Response(status="success", data=[ user for user in users ])

@router.get("/{user_id}", response_model=schemas_backend.Response[schemas_backend.UserResponse])
async def get_user(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get a single user by ID"""

    result = await db.execute(select(models.User).where(models.User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user_schema = schemas_backend.UserResponse.model_validate(user)
    return schemas_backend.Response(status="success", data=user_schema)

@router.get("/by_nick/{nick}", response_model=schemas_backend.Response[schemas_backend.UserResponse])
async def get_user_by_nick(
    nick: str,
    db: AsyncSession = Depends(get_db)
):
    """Get a single user by nick"""

    result = await db.execute(select(models.User).where(models.User.nick == nick))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user_schema = schemas_backend.UserResponse.model_validate(user)
    return schemas_backend.Response(status="success", data=user_schema)

# ============================= USERS CREATORS/UPDATERS ===============================
@router.post("/", status_code=201, response_model=schemas_backend.Response[schemas_backend.UserResponse])
async def create_user(
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    payload: Annotated[schemas_backend.UserCreate, Body(..., embed=True, description="User creation payload")],
    db: AsyncSession = Depends(get_db)
):
    """Create a new user"""
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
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

    user_schema = schemas_backend.UserResponse.model_validate(new_user)
    return schemas_backend.Response(status="success", data=user_schema)

@router.patch("/{user_id}", response_model=schemas_backend.Response[schemas_backend.UserResponse])
async def update_user(
    user_id: int,
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    payload: Annotated[schemas_backend.UserUpdate, Body(..., embed=True, description="User update payload")],
    db: AsyncSession = Depends(get_db)
):
    """Update an existing user"""
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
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

    user_schema = schemas_backend.UserResponse.model_validate(user)
    return schemas_backend.Response(status="success", data=user_schema)

@router.delete("/{user_id}", status_code=204)
async def delete_user(
    user_id: int,
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    db: AsyncSession = Depends(get_db)
):
    """Delete a user"""
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can delete users")

    result = await db.execute(select(models.User).where(models.User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    await db.delete(user)
    await db.commit()

    return
