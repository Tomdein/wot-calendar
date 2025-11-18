from sqlalchemy import Boolean, Column, Integer, String, Enum, Date, Table, Time, DateTime, ForeignKey, Index, func, select, and_, or_, desc
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.ext.mutable import MutableList
from datetime import datetime
from sqlalchemy.orm import relationship
from sqlalchemy.schema import CheckConstraint

from .database import Base
from .schemas.schedule import ReserveTypeEnum, ReserveStatusEnum


# ============================== Frontend/Backend SYSTEM MODELS ==============================

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    nick = Column(String, unique=True, nullable=False, index=True)
    admin = Column(Boolean, nullable=False, default=False, index=True)
    superadmin = Column(Boolean, nullable=False, default=False, index=True)

    team_links = relationship("TeamMember", back_populates="user", cascade="all, delete-orphan")

class Team(Base):
    __tablename__ = "teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False, index=True)
    color = Column(String, nullable=False)

    member_links = relationship("TeamMember", back_populates="team", cascade="all, delete-orphan")

# Association object for many-to-many relationships
class TeamMember(Base):
    __tablename__ = "team_members"
    user_id = Column(ForeignKey("users.id"), primary_key=True)
    team_id = Column(ForeignKey("teams.id"), primary_key=True)

    role = Column(String) # 'commander' or 'member'

    user = relationship("User", back_populates="team_links")
    team = relationship("Team", back_populates="member_links")

# Association table for Event-Team many-to-many relationships
class EventTeam(Base):
    __tablename__ = "event_teams"
    event_id = Column(ForeignKey("event.id"), primary_key=True)
    team_id = Column(ForeignKey("teams.id"), primary_key=True, nullable=True)
    commander = Column(String, nullable=True)

    event = relationship("Event", back_populates="team_links")
    team = relationship("Team")

    __table_args__ = (
        CheckConstraint("NOT(team_id IS NULL AND (commander IS NULL OR commander = ''))", name='chk_event_team_or_commander'),
    )

class EventTypes(Base):
    __tablename__ = "event_types"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    deleted = Column(Boolean, nullable=False, default=False, index=True)

    name = Column(String, unique=True, nullable=False, index=True)
    name_short = Column(String, nullable=False)
    color = Column(String, nullable=False)
    image_url = Column(String, nullable=True)

    events = relationship("Event", back_populates="event_type")

class DiscordEventData(Base):
    __tablename__ = "discord_events"

    id = Column(Integer, primary_key=True, index=True)

    # Discord message data
    message = Column(String, nullable=True)
    message_guild_id = Column(String, nullable=True)
    message_channel_id = Column(String, nullable=True)
    message_message_id = Column(String, nullable=True)

    # Discord event data
    event_message = Column(String, nullable=True)
    event_guild_id = Column(String, nullable=True)
    event_event_id = Column(String, nullable=True)
    event_invite_link = Column(String, nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), default=datetime.now)
    updated_at = Column(DateTime(timezone=True), default=datetime.now, onupdate=datetime.now)

    # Relationship back to events
    events = relationship("Event", back_populates="discord_event_data")

    # Property to construct Discord data structure
    @property
    def as_discord_event(self):
        from .schemas.backend import DiscordEvent, DiscordMessageLink, DiscordEventLink

        message_link = None
        if all([self.message_guild_id, self.message_channel_id, self.message_message_id]):
            message_link = DiscordMessageLink(
                guild_id=self.message_guild_id,
                channel_id=self.message_channel_id,
                message_id=self.message_message_id
            )

        event_link = None
        if all([self.event_guild_id, self.event_event_id, self.event_invite_link]):
            event_link = DiscordEventLink(
                guild_id=self.event_guild_id,
                event_id=self.event_event_id,
                invite_link=self.event_invite_link
            )

        return DiscordEvent(
            message=self.message,
            message_link=message_link,
            event_message=self.event_message,
            event_link=event_link
        )

    # Method to update from DiscordEvent schema
    def update_from_discord_event(self, discord_event):
        """Update this model from a DiscordEvent schema object"""
        self.message = discord_event.message
        self.event_message = discord_event.event_message

        if discord_event.message_link:
            self.message_guild_id = discord_event.message_link.guild_id
            self.message_channel_id = discord_event.message_link.channel_id
            self.message_message_id = discord_event.message_link.message_id
        else:
            self.message_guild_id = None
            self.message_channel_id = None
            self.message_message_id = None

        if discord_event.event_link:
            self.event_guild_id = discord_event.event_link.guild_id
            self.event_event_id = discord_event.event_link.event_id
            self.event_invite_link = discord_event.event_link.invite_link
        else:
            self.event_guild_id = None
            self.event_event_id = None
            self.event_invite_link = None

        self.updated_at = datetime.now()

class Event(Base):
    __tablename__ = 'event'

    __table_args__ = (
        CheckConstraint('event_at >= CURRENT_DATE', name='chk_event_at_future'),
        CheckConstraint("NOT(type_id IS NULL)", name='chk_event_type_valid'),
        CheckConstraint('event_to IS NULL OR event_to >= event_at', name='chk_event_to_after_event_at'),
    )

    id = Column(Integer, primary_key=True, autoincrement=True)
    deleted = Column(Boolean, nullable=False, default=False, index=True)

    event_at = Column(DateTime(timezone=True), nullable=False)
    event_to = Column(DateTime(timezone=True), nullable=True)  # Event end time
    type_id = Column(Integer, ForeignKey('event_types.id'), nullable=True)

    created_eventEdit_id = Column(Integer, ForeignKey('event_edit_history.id'), nullable=False)
    last_modified_eventEdit_id = Column(Integer, ForeignKey('event_edit_history.id'), nullable=True)
    last_modified_eventEdit_id_nonuser = Column(Integer, ForeignKey('event_edit_history.id'), nullable=True) # For system edits like discord sync

    # Discord integration - link to separate table
    discord_event_id = Column(Integer, ForeignKey('discord_events.id'), nullable=True, index=True)

    image_url = Column(String, nullable=True)

    # Relationships
    created_edit = relationship("EventEditHistory", foreign_keys=[created_eventEdit_id])
    last_modified_edit = relationship("EventEditHistory", foreign_keys=[last_modified_eventEdit_id])
    last_modified_edit_nonuser = relationship("EventEditHistory", foreign_keys=[last_modified_eventEdit_id_nonuser])
    poll_votes_history = relationship("PollVoteHistory", back_populates="event")
    event_type = relationship("EventTypes", back_populates="events")
    team_links = relationship("EventTeam", back_populates="event", cascade="all, delete-orphan")
    discord_event_data = relationship("DiscordEventData", back_populates="events")

    # Properties for backward compatibility with EventResponse schema
    @property
    def created_by(self) -> str:
        return self.created_edit.edited_by if self.created_edit else ""

    @property
    def created_at(self) -> datetime:
        return self.created_edit.edited_at if self.created_edit else datetime.now()

    @property
    def last_modified_by(self) -> str:
        return self.last_modified_edit.edited_by if self.last_modified_edit else None

    @property
    def last_modified_at(self) -> datetime:
        return self.last_modified_edit.edited_at if self.last_modified_edit else None

    # Property to construct Discord data structure for EventResponse
    @property
    def discord(self):
        from .schemas.backend import DiscordEvent

        if not self.discord_event_data:
            return DiscordEvent()

        return self.discord_event_data.as_discord_event    # Property to construct teams list for EventResponse

    @property
    def teams(self):
        from .schemas.backend import TeamOrCommander

        teams_list = []
        for team_link in self.team_links:
            if team_link.team_id is not None:
                teams_list.append(TeamOrCommander(id=team_link.team_id, commander=None))
            elif team_link.commander:
                teams_list.append(TeamOrCommander(id=None, commander=team_link.commander))

        return teams_list

class EventEditHistory(Base):
    __tablename__ = 'event_edit_history'

    id = Column(Integer, primary_key=True, autoincrement=True)
    wot_event_id = Column(Integer, ForeignKey('event.id', name="fk_event_edit_history_eventID"), nullable=True)
    edited_at = Column(DateTime(timezone=True), default=datetime.now)
    edited_by = Column(Integer, nullable=False)
    changes = Column(String, nullable=False)

    # Relationship to event
    event = relationship("Event", foreign_keys=[wot_event_id])

# ============================== Discord SYSTEM MODELS ==============================
class PollVoteHistory(Base):
    __tablename__ = 'poll_vote_history'

    id = Column(Integer, primary_key=True, autoincrement=True)
    wot_event_id = Column(Integer, ForeignKey('event.id', name="fk_poll_vote_history_eventID"), nullable=False, index=True)
    voted_at = Column(DateTime(timezone=True), default=datetime.now)

    discord_message_id = Column(Integer, nullable=False, index=True)
    poll_answer_id = Column(Integer, nullable=False)
    user_id = Column(Integer, nullable=False, index=True)
    username = Column(String, nullable=True)
    vote_action = Column(String, nullable=False)  # 'add' or 'remove'
    answer_text = Column(String, nullable=True)

    # Relationship to event
    event = relationship("Event", back_populates="poll_votes_history")

# Create indexes
Index('idx_poll_history_composite', PollVoteHistory.wot_event_id, PollVoteHistory.user_id, PollVoteHistory.poll_answer_id)


# ============================== Schedule SYSTEM MODELS ==============================
class ScheduledTask(Base):
    __tablename__ = "scheduled_tasks"
    __table_args__ = (
        CheckConstraint('start_datetime >= CURRENT_DATE', name='chk_schedule_date_future'),
        CheckConstraint('end_datetime >= start_datetime', name='chk_schedule_start_before_end'),
    )

    id = Column(Integer, primary_key=True, autoincrement=True)
    wot_event_id = Column(Integer, ForeignKey('event.id', name="fk_scheduled_tasks_eventID"), nullable=True, index=True)
    start_datetime = Column(DateTime(timezone=True), nullable=False)
    end_datetime = Column(DateTime(timezone=True), nullable=False)
    type = Column(String, nullable=False)

    __mapper_args__ = {
        'polymorphic_on': type,
        'polymorphic_identity': 'scheduled_task'
    }

    # Audit trail fields
    created_at = Column(DateTime(timezone=True), default=datetime.now)
    created_by = Column(String, nullable=True)
    moved_at = Column(DateTime(timezone=True), nullable=True)
    moved_by = Column(String, nullable=True)
    deleted_at = Column(DateTime(timezone=True), nullable=True)
    deleted_by = Column(String, nullable=True)

    # Status tracking
    status = Column(Enum(ReserveStatusEnum), nullable=False, default="scheduled")  # scheduled, active, completed, expired, deleted
    job_id = Column(String, nullable=True)  # APScheduler job ID for scheduled reservations

    # Delete request fields
    delete_reason = Column(String, nullable=True)

class Reserve(Base):
    __tablename__ = "reserves"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(Enum(ReserveTypeEnum), unique=True, nullable=False)
    max_daily_capacity = Column(Integer, nullable=False, default=1)  # rate limiting
    exclusive_group = Column(Integer, nullable=False, default=0)

    schedules = relationship("ReserveWeekSchedule", back_populates="reserve", cascade="all, delete-orphan")
    scheduled_reserves = relationship("ScheduledReserve", back_populates="reserve", cascade="all, delete-orphan")

class ReserveWeekSchedule(Base):
    __tablename__ = "reserve_week_schedule"
    __table_args__ = (
        CheckConstraint('day_of_week >= 0 AND day_of_week <= 6', name='chk_day_of_week_valid'),
    )

    id = Column(Integer, primary_key=True, autoincrement=True)
    reserve_id = Column(Integer, ForeignKey("reserves.id", name="fk_reserve_week_schedule_reserveID"), nullable=False)
    day_of_week = Column(Integer, nullable=False)   # 0=Monday … 6=Sunday
    start_time = Column(Time(timezone=True), nullable=False)
    end_time = Column(Time(timezone=True), nullable=False)

    reserve = relationship("Reserve", back_populates="schedules")

class ScheduledReserve(ScheduledTask):
    __tablename__ = "scheduled_reserves"

    id = Column(Integer, ForeignKey("scheduled_tasks.id", name="fk_scheduled_reserves_taskID"), primary_key=True)
    reserve_id = Column(Integer, ForeignKey("reserves.id", name="fk_scheduled_reserves_reserveID"), nullable=False)
    reserve = relationship("Reserve", back_populates="scheduled_reserves", foreign_keys=[reserve_id])

    __mapper_args__ = {
        'polymorphic_identity': 'scheduled_reserve',
    }
