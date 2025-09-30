from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import date, datetime
from typing import List, Optional
import json

from . import models, schemas
from .database import Base, engine, get_db
from .services.adminlist import AdminList
from .services.discord import DiscordClient
from .config import settings
from .services.discord_pub import publisher


Base.metadata.create_all(bind=engine)


app = FastAPI(title="Calendar Backend", version="1.0.0")


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_cors_origins_list(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


admin_list = AdminList(settings.admins_file)
discord_client = DiscordClient(
    webhook_url=settings.discord_webhook_url,
    guild_id=settings.discord_guild_id,
    channel_id=settings.discord_channel_id,
)

@app.on_event("startup")
async def startup_event():
    # Connect Redis when backend starts
    await publisher.connect()

@app.post("/discord/send")
async def send_discord_message(payload: dict):
    """
    Publishes a message to Discord via Redis PubSub.
    Example body: { "message": "Hello from backend 🚀" }
    """
    message = payload.get("message", "")
    if not message:
        return {"error": "Message cannot be empty"}

    await publisher.publish_message(message)
    return {"status": "Message published"}

@app.post("/scheduler/create")
async def create_scheduler_reserve(payload: dict):
    """
    Example body: { "type": "aaa" }
    """
    type = payload.get("type", "")
    if not type:
        return {"error": "Type cannot be empty"}

    print("Publishing reserve", payload)
    await publisher.publish_reserve(json.dumps(payload))
    return {"status": "Reserve published"}

@app.get("/scheduler/reserves-default-schedules")
async def get_reserves_default_schedules():
    """Get default reserve schedules JSON for frontend"""
    import json
    import os
    
    # Path to the scheduler default schedules file
    scheduler_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "scheduler", "default_reserve_schedule.json")
    
    try:
        if not os.path.exists(scheduler_path):
            return {"error": f"Default schedule file not found: {scheduler_path}"}
        
        with open(scheduler_path, "r", encoding="utf-8") as f:
            schedule_data = json.load(f)
        
        return {"status": "success", "data": schedule_data}
    except Exception as e:
        return {"status": "error", "message": f"Failed to load default schedules: {e}"}

@app.get("/scheduler/reserves-schedules")
async def get_reserves_schedules():
    """Get default reserve schedules JSON for frontend"""
    import json
    import os
    
    # Path to the scheduler default schedules file
    scheduler_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "scheduler", "default_reserve_schedule.json")
    
    try:
        if not os.path.exists(scheduler_path):
            return {"error": f"Default schedule file not found: {scheduler_path}"}
        
        with open(scheduler_path, "r", encoding="utf-8") as f:
            schedule_data = json.load(f)
        
        return {"status": "success", "data": schedule_data}
    except Exception as e:
        return {"status": "error", "message": f"Failed to load default schedules: {e}"}

@app.post("/scheduler/reload-schedules")
async def reload_default_schedules(payload: dict):
    """
    Reload default schedules in scheduler
    Example body: { "force": true }
    """
    force = payload.get("force", False)
    
    await publisher.publish_admin_request(json.dumps({
        "type": "reload_schedules",
        "force": force
    }))
    return {"status": "Reload request published"}

@app.get("/health")
def health():
    return {"status": "ok", "time": datetime.utcnow().isoformat()}


# ---- Users / pseudo login ----
@app.post("/setnick", response_model=schemas.NickInfo)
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
    return schemas.NickInfo(nick=nick, isAdmin=is_admin)


# ---- Event types ----
@app.get("/types", response_model=List[str])
def get_types():
    return settings.event_types

# ---- Post event to Discord ----
@app.post("/events/{event_id}/post_to_discord", response_model=schemas.EventOut)
def post_event_to_discord(event_id: int, db: Session = Depends(get_db)):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    if event.discord_url:
        raise HTTPException(status_code=400, detail="Event already posted to Discord")

    jump_url = discord_client.post_event(event, content=event.message)
    if not jump_url:
        raise HTTPException(status_code=500, detail="Failed to post event to Discord")

    event.discord_url = jump_url
    db.commit()
    db.refresh(event)

    # return schemas.DiscordPostResult(jump_url=jump_url)
    return schemas.EventOut.from_orm(event)

# ---- Events ----
@app.get("/events", response_model=List[schemas.EventOut])
def list_events(
    start: date = Query(..., description="Start date inclusive (YYYY-MM-DD)"),
    end: date = Query(..., description="End date inclusive (YYYY-MM-DD)"),
    db: Session = Depends(get_db),
):
    if end < start:
        raise HTTPException(status_code=400, detail="end must be >= start")

    rows = (
        db.query(models.Event)
        .filter(models.Event.date >= start, models.Event.date <= end)
        .order_by(models.Event.date.asc())
        .all()
    )
    return [schemas.EventOut.from_orm(r) for r in rows]

def get_image_url(event_type: str) -> Optional[str]:
    if event_type == "Šarvátky (SH10)":
        return "/bg-stronghold.jpg"
    elif event_type == "Šarvátky (SH8)":
        return "/bg-stronghold.jpg"
    elif event_type == "Ofenzívy":
        return "/bg-advances.png"
    return None

@app.post("/events", response_model=schemas.EventOut, status_code=201)
def create_event(payload: schemas.EventCreate, db: Session = Depends(get_db)):
# Authorization
    if not admin_list.is_admin(payload.nick):
        raise HTTPException(status_code=403, detail="Only admins can create events")

    # Validate type
    if payload.type not in settings.event_types:
        raise HTTPException(status_code=400, detail="Unknown event type")

    # Enforce at most 1 event per date
    existing = db.query(models.Event).filter(models.Event.date == payload.date).first()
    if existing:
        raise HTTPException(status_code=409, detail="There is already an event for this date")

    # Persist event without discord_url first
    event = models.Event(
        date=payload.date,
        time=payload.time,
        type=payload.type,
        commander=payload.commander,
        created_by=payload.nick,
        created_at=payload.timestamp,
        message=payload.message,
        discord_url=None,
        image_url=None,
    )
    event.image_url = get_image_url(payload.type)

    db.add(event)
    db.commit()
    db.refresh(event)
    
    return schemas.EventOut.from_orm(event)

@app.put("/events/{event_id}", response_model=schemas.EventOut)
def update_event(event_id: int, event_update: schemas.EventUpdate, db: Session = Depends(get_db)):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    # Update only fields that are provided
    update_data = event_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(event, field, value)

    event.last_modified_by = event_update.nick
    event.last_modified_at = event_update.timestamp
        
    event.image_url = get_image_url(event.type)

    db.commit()
    db.refresh(event)
    return schemas.EventOut.from_orm(event)


@app.delete("/events/{event_id}", status_code=204)
def delete_event(event_id: int, nick: str, db: Session = Depends(get_db)):
    if not admin_list.is_admin(nick):
        raise HTTPException(status_code=403, detail="Only admins can delete events")


    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")


    db.delete(event)
    db.commit()
    return None
