from typing import Annotated

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.database import get_db
from database import models
from database.schemas import backend as schemas_backend

from app.services.userlist import user_list

router = APIRouter(prefix="/teams", tags=["Teams"])

# ============================= TEAMS GETTERS ===============================
@router.get("/", response_model=schemas_backend.Response[list[schemas_backend.TeamResponse]])
async def get_teams(
    db: AsyncSession = Depends(get_db)
    ):
    """Get all teams"""


    result = await db.execute(select(models.Team))
    teams = result.scalars().all()

    return schemas_backend.Response(status="success", data=[team for team in teams ])

@router.get("/{team_id}/members", response_model=schemas_backend.Response[list[schemas_backend.UserResponse]])
async def get_team_members(
    team_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get all members of a team"""

    result = await db.execute(select(models.User).join(models.TeamMember).where(models.TeamMember.team_id == team_id))
    members = result.scalars().all()

    return schemas_backend.Response(status="success", data=[member for member in members])

@router.get("/{team_id}", response_model=schemas_backend.Response[schemas_backend.TeamResponse])
async def get_team(
    team_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get a single team by ID"""

    result = await db.execute(select(models.Team).where(models.Team.id == team_id))
    team = result.scalar_one_or_none()

    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    return schemas_backend.Response(status="success", data=team)

@router.get("/by_name/{team_name}", response_model=schemas_backend.Response[schemas_backend.TeamResponse])
async def get_team_by_name(
    team_name: str,
    db: AsyncSession = Depends(get_db)
):
    """Get a single team by name"""

    result = await db.execute(select(models.Team).where(models.Team.name == team_name))
    team = result.scalar_one_or_none()

    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    return schemas_backend.Response(status="success", data=team)

@router.get("/by_nick/{nick}", response_model=schemas_backend.Response[list[schemas_backend.TeamResponse]])
async def get_teams_by_nick(
    nick: str,
    db: AsyncSession = Depends(get_db)
):
    """Get all teams a user is member of by their nick"""

    result = await db.execute(
        select(models.Team)
        .join(models.TeamMember)
        .join(models.User)
        .where(models.User.nick == nick)
    )
    teams = result.scalars().all()

    return schemas_backend.Response(status="success", data=[team for team in teams])

# ============================= TEAMS CREATORS/UPDATERS ===============================
@router.post("/", status_code=201)
async def create_team(
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    payload: Annotated[schemas_backend.TeamCreate, Body(..., embed=True, description="Team creation payload")],
    db: AsyncSession = Depends(get_db)
):
    """Create a new team"""
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can create events")

    # Check if team with the same name already exists
    result = await db.execute(select(models.Team).where(models.Team.name == payload.name))
    existing_team = result.scalar_one_or_none()
    if existing_team:
        raise HTTPException(status_code=400, detail="Team with this name already exists")

    new_team = models.Team(name=payload.name, color=payload.color if payload.color else "#FFFFFF")
    db.add(new_team)
    await db.commit()
    await db.refresh(new_team)

    team_schema = schemas_backend.TeamResponse.model_validate(new_team)
    return schemas_backend.Response(status="success", data=team_schema)

@router.patch("/{team_id}")
async def update_team(
    team_id: int,
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    payload: Annotated[schemas_backend.TeamUpdate, Body(..., embed=True, description="Team update payload")],
    db: AsyncSession = Depends(get_db)
):
    """Update an existing team"""
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can create events")

    result = await db.execute(select(models.Team).where(models.Team.id == team_id))
    team = result.scalar_one_or_none()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    # Update team attributes
    team.name = payload.name
    team.color = payload.color if payload.color else team.color

    await db.commit()
    await db.refresh(team)

    team_schema = schemas_backend.TeamResponse.model_validate(team)
    return schemas_backend.Response(status="success", data=team_schema)

@router.delete("/{team_id}", status_code=204)
async def delete_team(
    team_id: int,
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    db: AsyncSession = Depends(get_db)
):
    """Delete a team"""
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can create events")

    result = await db.execute(select(models.Team).where(models.Team.id == team_id))
    team = result.scalar_one_or_none()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    await db.delete(team)
    await db.commit()

    return

# ============================= TEAM MEMBERSHIP MANAGEMENT ===============================
@router.post("/{team_id}/members", status_code=201, response_model=schemas_backend.Response[schemas_backend.TeamMemberResponse])
async def add_team_member(
    team_id: int,
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    payload: Annotated[schemas_backend.TeamMemberAdd, Body(..., embed=True, description="Team member addition payload")],
    db: AsyncSession = Depends(get_db)
):
    """Add a member to a team"""
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can create events")

    # Check if team exists
    result = await db.execute(select(models.Team).where(models.Team.id == team_id))
    team = result.scalar_one_or_none()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    # Check if user exists
    result = await db.execute(select(models.User).where(models.User.id == payload.user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Check if user is already a member of the team
    result = await db.execute(
        select(models.TeamMember)
        .where(models.TeamMember.team_id == team_id)
        .where(models.TeamMember.user_id == payload.user_id)
    )
    existing_membership = result.scalar_one_or_none()
    if existing_membership:
        raise HTTPException(status_code=400, detail="User is already a member of the team")

    new_membership = models.TeamMember(user_id=payload.user_id, team_id=team_id, role='member')
    db.add(new_membership)
    await db.commit()

    membership_schema = schemas_backend.TeamMemberResponse.model_validate(new_membership)
    return schemas_backend.Response(status="success", data=membership_schema)

@router.patch("/{team_id}/members/{user_id}", response_model=schemas_backend.Response[schemas_backend.TeamMemberResponse])
async def update_team_member_role(
    team_id: int,
    user_id: int,
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    payload: Annotated[schemas_backend.TeamMemberAdd, Body(..., embed=True, description="Team member role update payload")],
    db: AsyncSession = Depends(get_db)
):
    """Update a team member's role"""
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can create events")

    # Check if team exists
    result = await db.execute(select(models.Team).where(models.Team.id == team_id))
    team = result.scalar_one_or_none()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    # Check if user exists
    result = await db.execute(select(models.User).where(models.User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Check if user is a member of the team
    result = await db.execute(
        select(models.TeamMember)
        .where(models.TeamMember.team_id == team_id)
        .where(models.TeamMember.user_id == user_id)
    )
    membership = result.scalar_one_or_none()
    if not membership:
        raise HTTPException(status_code=404, detail="User is not a member of the team")

    # Update role
    membership.role = payload.role

    await db.commit()
    await db.refresh(membership)

    membership_schema = schemas_backend.TeamMemberResponse.model_validate(membership)
    return schemas_backend.Response(status="success", data=membership_schema)

@router.delete("/{team_id}/members/{user_id}", status_code=204)
async def remove_team_member(
    team_id: int,
    user_id: int,
    auth: Annotated[schemas_backend.Auth, Body(..., embed=True, description="Nickname of the user performing the action")],
    db: AsyncSession = Depends(get_db)
):
    """Remove a member from a team"""
    # Authorization
    if not user_list.is_admin(nick=auth.nick):
        raise HTTPException(status_code=403, detail="Only admins can create events")

    # Check if team exists
    result = await db.execute(select(models.Team).where(models.Team.id == team_id))
    team = result.scalar_one_or_none()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    # Check if user exists
    result = await db.execute(select(models.User).where(models.User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Check if user is a member of the team
    result = await db.execute(
        select(models.TeamMember)
        .where(models.TeamMember.team_id == team_id)
        .where(models.TeamMember.user_id == user_id)
    )
    membership = result.scalar_one_or_none()
    if not membership:
        raise HTTPException(status_code=404, detail="User is not a member of the team")

    await db.delete(membership)
    await db.commit()

    return {"status": "success", "data": {"user_id": user_id, "team_id": team_id}}
