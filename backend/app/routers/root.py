from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session


from .. import models, schemas
from ..services.adminlist import admin_list
from ..database import get_db

router = APIRouter()

@router.get("/health")
def health():
    return {"status": "ok", "time": datetime.now().isoformat()}

# ---- Users / pseudo login ----
@router.post("/setnick", response_model=schemas.NickInfo)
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
