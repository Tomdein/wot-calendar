from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends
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
@router.post("/set-nick", response_model=schemas.NickInfo, response_model_exclude_unset=True)
def set_nick(payload: schemas.SetNick, db: Session = Depends(get_db)):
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

    if is_superadmin:
        return schemas.NickInfo(nick=nick, isAdmin=is_admin, isSuperAdmin=is_superadmin)
    else:
        # Hide isSuperAdmin field - less attack vectors
        return schemas.NickInfo(nick=nick, isAdmin=is_admin)

@router.get("/ws-create-token", response_model=schemas.WSCreateToken)
def create_ws_token(payload: schemas.SetNick, db: Session = Depends(get_db)):

    nick = payload.nick.strip()
    if not nick:
        nick = "anonymous"
        
    token = token_store.generate_token(user_id=nick)
    return schemas.WSCreateToken(token=token)
