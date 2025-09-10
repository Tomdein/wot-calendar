from pydantic import BaseModel, Field, ConfigDict
from datetime import date

class SetNick(BaseModel):
    nick: str = Field(..., min_length=1, max_length=64)

class NickInfo(BaseModel):
    nick: str
    isAdmin: bool

class EventBase(BaseModel):
    day: date
    time: str # HH:MM
    type: str
    commander: str

class EventCreate(EventBase):
    nick: str
    post_to_discord: bool = True

class EventUpdate(EventBase):
    nick: str

class EventOut(EventBase):
    id: int
    created_by: str
    last_modified_by: str | None
    discord_url: str | None
    image_url: str | None

    model_config = ConfigDict(from_attributes=True)
    