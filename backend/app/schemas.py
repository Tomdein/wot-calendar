from pydantic import BaseModel, Field, ConfigDict
from datetime import date

class SetNick(BaseModel):
    nick: str = Field(..., min_length=1, max_length=64)

class NickInfo(BaseModel):
    nick: str
    isAdmin: bool

class EventBase(BaseModel):
    date: date
    time: str # HH:MM
    type: str
    commander: str
    message: str | None

class EventCreate(EventBase):
    nick: str
    timestamp: int

class EventUpdate(EventBase):
    nick: str
    timestamp: int

class EventOut(EventBase):
    id: int
    created_by: str
    last_modified_by: str | None
    last_modified_at: int | None
    discord_url: str | None
    image_url: str | None

    model_config = ConfigDict(from_attributes=True)
    
class DiscordPayload(BaseModel):
    content: str
    # username: str | None
    # avatar_url: str | None
