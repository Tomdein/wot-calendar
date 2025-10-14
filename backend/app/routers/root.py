from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.database import get_db
from database import models
import database.schemas.backend as schemas

from app.services.adminlist import admin_list
from app.services.token import token_store

router = APIRouter()

@router.get("/health")
def health():
    return {"status": "ok", "time": datetime.now().isoformat()}

# ---- Users / pseudo login ----
@router.post("/set-nick", response_model=schemas.AuthInfo, response_model_exclude_unset=True)
async def set_nick(payload: schemas.Auth, db: AsyncSession = Depends(get_db)):
    nick = payload.nick.strip()
    if not nick:
        raise HTTPException(status_code=400, detail="Nickname cannot be empty")

    result = await db.execute(select(models.User).filter(models.User.nick == nick))
    user = result.scalar_one_or_none()
    if not user:
        user = models.User(nick=nick)
        db.add(user)
        await db.commit()
        await db.refresh(user)

    is_admin = admin_list.is_admin(nick)
    is_superadmin = admin_list.is_superadmin(nick)

    # Hide isAdmin & isSuperAdmin field - less attack vectors
    if is_admin == False:
        is_admin = None

    if is_superadmin == False:
        is_superadmin = None

    return schemas.AuthInfo(nick=nick, isAdmin=is_admin, isSuperAdmin=is_superadmin)

@router.post("/ws-pair-token-nick", response_model=schemas.WSPairTokenOut)
async def pair_ws_token(payload: schemas.WSPairToken, db: AsyncSession = Depends(get_db)):

    nick = payload.nick.strip()
    if not nick:
        nick = "anonymous"

    token = token_store.pair_nick_to_token(payload.token, nick)
    return schemas.WSPairTokenOut(success=True)

@router.get("/ws-get-tokens", response_model=schemas.WSTokensDict)
async def get_ws_tokens(payload: schemas.Auth, db: AsyncSession = Depends(get_db)):
    nick = payload.nick.strip()
    if not nick:
        raise HTTPException(status_code=400, detail="Nickname cannot be empty")
    if not admin_list.is_superadmin(nick):
        raise HTTPException(status_code=403, detail="Only certain users can get tokens")

    tokens = token_store.get_all_tokens()
    return schemas.WSTokensDict(tokens=tokens)

@router.get("/auth-info", response_model=schemas.AuthInfo, response_model_exclude_none=True)
async def get_auth_info(nick = Query(..., description="User nickname"), db: AsyncSession = Depends(get_db)):
    nick = nick.strip()
    if not nick:
        raise HTTPException(status_code=400, detail="Nickname cannot be empty")

    is_admin = admin_list.is_admin(nick)
    is_superadmin = admin_list.is_superadmin(nick)

    # Hide isAdmin & isSuperAdmin field - less attack vectors
    if is_admin == False:
        is_admin = None

    if is_superadmin == False:
        is_superadmin = None

    return schemas.AuthInfo(nick=nick, isAdmin=is_admin, isSuperAdmin=is_superadmin)
