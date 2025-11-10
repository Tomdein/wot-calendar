from typing import Annotated, Optional, Generic, TypeVar
from pydantic import BaseModel, Field, ConfigDict, model_validator
from datetime import datetime

# ============================ BASE RESPONSE MODEL ============================
T = TypeVar('T')
class Response(BaseModel, Generic[T]):
    model_config = ConfigDict(from_attributes=True, exclude_none=True)

    status: Annotated[str, Field()]

    data: Annotated[Optional[T], Field(default=None)]
    message: Annotated[Optional[str], Field(default=None)]

# ============================== AUTH MODELS ==============================
class Auth(BaseModel):
    nick: Annotated[str, Field(..., min_length=1, max_length=64)]

class AuthResponse(BaseModel):
    isAdmin: Annotated[Optional[bool], Field(default=None)]
    isSuperAdmin: Annotated[Optional[bool], Field(default=None)]

# ============================== WS MODELS ==============================
class WSPairToken(BaseModel):
    token: str

class WSTokensDict(BaseModel):
    tokens: dict[str, Optional[Auth]]

# ============================== EVENT MODELS ==============================
class EventCreate(BaseModel):
    event_at: Annotated[datetime, Field()]
    type: Annotated[Optional[str], Field(default=None)]
    type_id: Annotated[Optional[int], Field(default=None)]
    team: Annotated[int | None, Field(default=None)]
    commander: Annotated[str | None, Field(default=None, min_length=1, max_length=64)]
    message: Annotated[Optional[str], Field(default=None)]

    @model_validator(mode="after")
    def _has_type(self):
        if (self.type is None or self.type == '') and self.type_id is None:
            raise ValueError("type or type_id must be set")

        return self

    @model_validator(mode="after")
    def _has_team_xor_commander(self):
        # Either team or commander must be set, but not both (!= is XOR)
        if self.team is None != (self.commander is None or self.commander == ''):
            raise ValueError("Either team or commander must be set, but not both")

        return self

class EventUpdate(BaseModel):
    deleted: Annotated[Optional[bool], Field(default=None)]
    event_at: Annotated[Optional[datetime], Field(default=None)]
    type: Annotated[Optional[str], Field(default=None)]
    type_id: Annotated[Optional[int], Field(default=None)]
    team: Annotated[Optional[int], Field(default=None)]
    commander: Annotated[Optional[str], Field(default=None, min_length=1, max_length=64)]
    message: Annotated[Optional[str], Field(default=None)]

    @model_validator(mode="after")
    def _has_team_xor_commander(self):
        if self.team is None != (self.commander is None or self.commander == ''):
            raise ValueError("Either team or commander must be set, but not both")

        return self

class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    deleted: bool

    event_at: datetime
    type: Optional[str]
    type_id: Optional[int]
    team: Optional[int]
    commander: Optional[str]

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

# ============================== TEAM MODELS ==============================
class TeamCreate(BaseModel):
    name: Annotated[str, Field(min_length=1, max_length=64)]
    color: Annotated[str, Field(default=None)]

class TeamUpdate(BaseModel):
    id: Annotated[int, Field()]
    name: Annotated[Optional[str], Field(default=None, min_length=1, max_length=64)]
    color: Annotated[Optional[str], Field(default=None)]

class TeamMemberAdd(BaseModel):
    user_id: Annotated[int, Field()]
    team_id: Annotated[int, Field()]
    role: Annotated[str, Field()]

class TeamMemberRemove(BaseModel):
    user_id: Annotated[int, Field()]
    team_id: Annotated[int, Field()]

# ============================== USER MODELS ==============================
class UserCreate(BaseModel):
    nick: Annotated[str, Field(min_length=1, max_length=64)]

class UserUpdate(BaseModel):
    nick: Annotated[str | None, Field(default=None, min_length=1, max_length=64)]
