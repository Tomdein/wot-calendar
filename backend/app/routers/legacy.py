from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app import schemas, models
from app.database import get_db
from app.services.adminlist import admin_list
from app.services.discord import DiscordClient
from app.config import settings

router = APIRouter(prefix="/legacy", tags=["Legacy Events"])

discord_client = DiscordClient(
    webhook_url=settings.discord_webhook_url,
    guild_id=settings.discord_guild_id,
    channel_id=settings.discord_channel_id,
)

# ---- Post event to Discord ----
@router.post("/events/{event_id}/post_to_discord", response_model=schemas.EventOut)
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
    return schemas.EventOut.model_validate(event)
