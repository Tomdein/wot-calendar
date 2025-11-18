from typing import Annotated, Optional, Generic, TypeVar
from pydantic import BaseModel, Field, ConfigDict, computed_field, model_validator
from datetime import datetime

# ============================ BASE RESPONSE MODEL ============================
T = TypeVar('T')
class Response(BaseModel, Generic[T]):
    model_config = ConfigDict(from_attributes=True, exclude_none=True)

    status: Annotated[str, Field()]

    data: Annotated[Optional[T], Field(default=None)]
    message: Annotated[Optional[str], Field(default=None)]

# ============================== DISCORD MODELS ==============================
class DiscordMessageLink(BaseModel):
    guild_id: Annotated[str, Field()]
    channel_id: Annotated[str, Field()]
    message_id: Annotated[str, Field()]

    @computed_field
    @property
    def url(self) -> str:
        return f"https://discord.com/channels/{self.guild_id}/{self.channel_id}/{self.message_id}"

class DiscordEventLink(BaseModel):
    guild_id: Annotated[str, Field()]
    event_id: Annotated[str, Field()]
    invite_link: Annotated[str, Field()]

class DiscordEvent(BaseModel):
    message: Annotated[Optional[str], Field(default=None)]
    message_link: Annotated[Optional[DiscordMessageLink], Field(default=None)]
    event_message: Annotated[Optional[str], Field(default=None)]
    event_link: Annotated[Optional[DiscordEventLink], Field(default=None)]

# ============================== AUTH MODELS ==============================
class Auth(BaseModel):
    nick: Annotated[str, Field(..., min_length=1, max_length=64)]

class AuthResponse(BaseModel):
    isAdmin: Annotated[Optional[bool], Field(default=None)]
    isSuperAdmin: Annotated[Optional[bool], Field(default=None)]

# ============================== WS MODELS ==============================
class WSPairToken(BaseModel):
    token: Annotated[str, Field()]

class WSTokensDict(BaseModel):
    tokens: Annotated[dict[str, Optional[Auth]], Field()]

# ============================== EVENT TYPE MODELS ==============================
class EventTypeCreate(BaseModel):
    name: Annotated[str, Field(min_length=1, max_length=128)]
    name_short: Annotated[str, Field(min_length=1, max_length=32)]
    color: Annotated[str, Field(min_length=1, max_length=16)]
    image_url: Annotated[Optional[str], Field(default=None, max_length=256)]

class EventTypeUpdate(BaseModel):
    name: Annotated[Optional[str], Field(default=None, min_length=1, max_length=128)]
    name_short: Annotated[Optional[str], Field(default=None, min_length=1, max_length=32)]
    color: Annotated[Optional[str], Field(default=None, min_length=1, max_length=16)]
    image_url: Annotated[Optional[str], Field(default=None, max_length=256)]

class EventTypeResponse(EventTypeCreate):
    model_config = ConfigDict(from_attributes=True)

    id: Annotated[int, Field()]
    deleted: Annotated[bool, Field()]

# ============================== TEAM OR COMMANDER MODELS ==============================
class TeamOrCommander(BaseModel):
    """Represents either a team assignment or commander assignment for an event."""
    id: Annotated[Optional[int], Field(default=None)]  # Team ID if this is a team assignment
    commander: Annotated[Optional[str], Field(default=None)]  # Commander name if this is a commander assignment

    @model_validator(mode="after")
    def _has_team_xor_commander(self):
        # Exactly one of team_id or commander must be set
        has_team = self.id is not None
        has_commander = self.commander is not None and self.commander.strip() != ""

        if has_team == has_commander:  # XOR check
            raise ValueError("Exactly one of 'id' (team) or 'commander' must be set")
        return self

# ============================== EVENT MODELS ==============================
class EventCreate(BaseModel):
    event_at: Annotated[datetime, Field()]
    event_to: Annotated[Optional[datetime], Field(default=None)]
    type_id: Annotated[int, Field()]
    teams: Annotated[list[TeamOrCommander], Field(default_factory=list)]

    # Discord integration (optional for creation)
    discord: Annotated[Optional[DiscordEvent], Field(default=None)]

    @model_validator(mode="after")
    def _validate_event_times(self):
        if self.event_to is not None and self.event_to <= self.event_at:
            raise ValueError("event_to must be after event_at")
        return self

class EventUpdate(BaseModel):
    deleted: Annotated[Optional[bool], Field(default=None)]
    event_at: Annotated[Optional[datetime], Field(default=None)]
    event_to: Annotated[Optional[datetime], Field(default=None)]
    type_id: Annotated[Optional[int], Field(default=None)]
    teams: Annotated[Optional[list[TeamOrCommander]], Field(default=None)]

    # Discord integration (optional for updates)
    discord: Annotated[Optional[DiscordEvent], Field(default=None)]

    @model_validator(mode="after")
    def _validate_event_times(self):
        if (self.event_to is not None and self.event_at is not None
            and self.event_to <= self.event_at):
            raise ValueError("event_to must be after event_at")
        return self

class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Annotated[int, Field()]
    deleted: Annotated[bool, Field()]

    event_at: Annotated[datetime, Field()]
    event_to: Annotated[Optional[datetime], Field(default=None)]
    type_id: Annotated[int, Field(default=None)]
    teams: Annotated[list[TeamOrCommander], Field()]

    image_url: Annotated[Optional[str], Field(default=None)] # Event image URL for the future?

    # Discord integration
    discord: Annotated[Optional[DiscordEvent], Field(default=None)]

    # Event edit tracking
    created_eventEdit_id: Annotated[Optional[int], Field(default=None)]
    last_modified_eventEdit_id: Annotated[Optional[int], Field(default=None)]
    last_modified_eventEdit_id_nonuser: Annotated[Optional[int], Field(default=None)]

# =========================== EVENT EDIT MODELS ===========================
class EventEditResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Annotated[int, Field()]
    event_id: Annotated[int, Field()]
    edited_at: Annotated[datetime, Field()]
    edited_by: Annotated[int, Field(default=None)]
    changes: Annotated[str, Field()]

# ============================== TEAM MODELS ==============================
class TeamResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Annotated[int, Field()]
    name: Annotated[str, Field()]
    color: Annotated[str, Field()]

class TeamCreate(BaseModel):
    name: Annotated[str, Field(min_length=1, max_length=64)]
    color: Annotated[str, Field(default=None)]

class TeamUpdate(BaseModel):
    id: Annotated[int, Field()]
    name: Annotated[Optional[str], Field(default=None, min_length=1, max_length=64)]
    color: Annotated[Optional[str], Field(default=None)]

class TeamMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: Annotated[int, Field()]
    team_id: Annotated[int, Field()]
    role: Annotated[str, Field()]

class TeamMemberAdd(BaseModel):
    user_id: Annotated[int, Field()]
    team_id: Annotated[int, Field()]
    role: Annotated[str, Field()]

class TeamMemberRemove(BaseModel):
    user_id: Annotated[int, Field()]
    team_id: Annotated[int, Field()]

# ============================== USER MODELS ==============================
class User(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Annotated[int, Field()]
    nick: Annotated[str, Field()]
    admin: Annotated[bool, Field()]
    superadmin: Annotated[bool, Field()]

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Annotated[int, Field()]
    nick: Annotated[str, Field()]

class UserCreate(BaseModel):
    nick: Annotated[str, Field(min_length=1, max_length=64)]

class UserUpdate(BaseModel):
    nick: Annotated[str | None, Field(default=None, min_length=1, max_length=64)]
