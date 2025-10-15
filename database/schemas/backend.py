from typing import Annotated, Optional
from pydantic import BaseModel, Field, ConfigDict, model_validator
from datetime import datetime

class Auth(BaseModel):
    nick: Annotated[str, Field(..., min_length=1, max_length=64)]

class AuthResponse(BaseModel):
    isAdmin: Annotated[Optional[bool], Field(default=None)]
    isSuperAdmin: Annotated[Optional[bool], Field(default=None)]

class WSPairToken(BaseModel):
    token: str

class WSTokensDict(BaseModel):
    tokens: dict[str, Optional[Auth]]

class EventCreate(BaseModel):
    event_at: Annotated[datetime, Field()]
    type: Annotated[Optional[str], Field(default=None)]
    type_id: Annotated[Optional[int], Field(default=None)]
    commander: Annotated[str, Field(min_length=1, max_length=64)]
    message: Annotated[Optional[str], Field(default=None)]

    @model_validator(mode="after")
    def _has_type(self):
        if (self.type is None or self.type == '') and self.type_id is None:
            raise ValueError("type or type_id must be set")

        return self

class EventUpdate(BaseModel):
    deleted: Annotated[Optional[bool], Field(default=None)]
    event_at: Annotated[Optional[datetime], Field(default=None)]
    type: Annotated[Optional[str], Field(default=None)]
    type_id: Annotated[Optional[int], Field(default=None)]
    commander: Annotated[Optional[str], Field(default=None, min_length=1, max_length=64)]
    message: Annotated[Optional[str], Field(default=None)]

class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    deleted: bool

    event_at: datetime
    type: Optional[str]
    type_id: Optional[int]
    commander: str

    created_by: str
    created_at: datetime
    last_modified_by: Annotated[Optional[str], Field(default=None)]
    last_modified_at: Annotated[Optional[datetime], Field(default=None)]
    discord_url: Annotated[Optional[str], Field(default=None)]
    image_url: Annotated[Optional[str], Field(default=None)]

    @model_validator(mode="after")
    def _has_type(self):
        if (self.type is None or self.type == '') and self.type_id is None:
            raise ValueError("type or type_id must be set")

        return self
