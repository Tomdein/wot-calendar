from typing import Annotated, Optional
from pydantic import BaseModel, Field, ConfigDict
from datetime import date

class Auth(BaseModel):
    nick: str = Field(..., min_length=1, max_length=64)

class AuthInfo(BaseModel):
    nick: str
    isAdmin: Annotated[Optional[bool], Field(default=None)]
    isSuperAdmin: Annotated[Optional[bool], Field(default=None)]

class WSPairToken(BaseModel):
    token: str
    nick: str

class WSPairTokenOut(BaseModel):
    success: bool

class WSTokensDict(BaseModel):
    tokens: dict[str, Optional[str]]

class EventBase(BaseModel):
    date: date
    time: str # HH:MM
    type: str
    commander: str
    message: Annotated[Optional[str], Field(default=None)]

class EventCreate(EventBase):
    nick: str
    timestamp: int

class EventUpdate(EventBase):
    nick: str
    timestamp: int

class EventOut(EventBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_by: str
    last_modified_by: Annotated[Optional[str], Field(default=None)]
    last_modified_at: Annotated[Optional[int], Field(default=None)]
    discord_url: Annotated[Optional[str], Field(default=None)]
    image_url: Annotated[Optional[str], Field(default=None)]
