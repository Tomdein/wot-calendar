from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session

from app import models, schemas
from app.services.adminlist import admin_list
from app.services.token import token_store
from app.database import get_db

router = APIRouter()

@router.get("/health")
def health():
    return {"status": "ok", "time": datetime.now().isoformat()}

# ---- Users / pseudo login ----
@router.post("/set-nick", response_model=schemas.AuthInfo, response_model_exclude_unset=True)
def set_nick(payload: schemas.Auth, db: Session = Depends(get_db)):
    nick = payload.nick.strip()
    if not nick:
        raise HTTPException(status_code=400, detail="Nickname cannot be empty")

    user = db.query(models.User).filter(models.User.nick == nick).first()
    if not user:
        user = models.User(nick=nick)
        db.add(user)
        db.commit()
        db.refresh(user)

    is_admin = admin_list.is_admin(nick)
    is_superadmin = admin_list.is_superadmin(nick)

    # Hide isAdmin & isSuperAdmin field - less attack vectors
    if is_admin == False:
        is_admin = None

    if is_superadmin == False:
        is_superadmin = None

    return schemas.AuthInfo(nick=nick, isAdmin=is_admin, isSuperAdmin=is_superadmin)

@router.get("/ws-create-token", response_model=schemas.WSCreateToken)
def create_ws_token(nick = Query(..., description="User nickname"), db: Session = Depends(get_db)):

    nick = nick.strip()
    if not nick:
        nick = "anonymous"
        
    token = token_store.generate_token(user_id=nick)
    print(schemas.WSCreateToken(token=token))
    return schemas.WSCreateToken(token=token)

@router.get("/ws-get-tokens", response_model=schemas.WSTokensDict)
def get_ws_tokens(payload: schemas.Auth, db: Session = Depends(get_db)):
    nick = payload.nick.strip()
    if not nick:
        raise HTTPException(status_code=400, detail="Nickname cannot be empty")
    if not admin_list.is_superadmin(nick):
        raise HTTPException(status_code=403, detail="Only certain users can get tokens")

    tokens = token_store.get_all_tokens()
    return schemas.WSTokensDict(tokens=tokens)

@router.get("/auth-info", response_model=schemas.AuthInfo, response_model_exclude_none=True)
def get_auth_info(nick = Query(..., description="User nickname"), db: Session = Depends(get_db)):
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
