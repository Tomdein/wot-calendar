from typing import Annotated
from fastapi import APIRouter, Body, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database.database import get_db
import database.schemas.backend as schemas

from app.services.userlist import user_list
from app.services.token import token_store

router = APIRouter(prefix="/management/ws", tags=["WebSocket Management"])

@router.get("/ws-get-tokens", response_model=schemas.WSTokensDict)
async def get_ws_tokens(
        auth: Annotated[schemas.Auth, Body(..., description="Nickname of the user performing the action")],
        db: AsyncSession = Depends(get_db)
    ):
    nick = auth.nick.strip()
    if not nick:
        raise HTTPException(status_code=400, detail="Nickname cannot be empty")
    if not user_list.is_superadmin(nick=nick):
        raise HTTPException(status_code=403, detail="Only certain users can get tokens")

    tokens = token_store.get_all_tokens()
    return schemas.WSTokensDict(tokens=tokens)
