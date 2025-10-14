from sqlalchemy import Boolean, Column, Integer, String, Enum, Date, Time, DateTime, ForeignKey, Index, func, select, and_, or_, desc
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

class Event(Base):
    __tablename__ = 'event'

    __table_args__ = (
        CheckConstraint('date >= CURRENT_DATE', name='chk_event_date_future'),
        CheckConstraint("time ~ '^[0-2][0-9]:[0-5][0-9]$'", name='chk_event_time_format'),
        CheckConstraint("NOT((type IS NULL OR type = '') OR (type_id IS NULL))", name='chk_event_type_valid')
    )

    id = Column(Integer, primary_key=True, autoincrement=True)

    date = Column(DateTime, nullable=False)
    time = Column(String, nullable=False)
    type = Column(String, nullable=True)
    type_id = Column(Integer, nullable=True)
    commander = Column(String, nullable=False)

    created_at = Column(DateTime, default=datetime.now)
    created_by = Column(String, nullable=False)
    last_modified_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)
    last_modified_by = Column(String, nullable=True)

    image_url = Column(String, nullable=True)

    # Discord related fields
    discord_message_id = Column(Integer, nullable=True, index=True)
    discord_event_id = Column(Integer, nullable=True)
    channel_id = Column(Integer, nullable=True)
    guild_id = Column(Integer, nullable=True)
    message = Column(String, nullable=True)

    # Relationships
    event_edit_history = relationship("EventEditHistory", back_populates="event")
    poll_votes_history = relationship("PollVoteHistory", back_populates="event")

class EventEditHistory(Base):
    __tablename__ = 'event_edit_history'

    id = Column(Integer, primary_key=True, autoincrement=True)
    wot_event_id = Column(Integer, ForeignKey('event.id'), nullable=False)
    edited_at = Column(DateTime, default=datetime.now)
    edited_by = Column(String, nullable=False)
    changes = Column(String, nullable=False)

    # Relationship to event
    event = relationship("Event", back_populates="event_edit_history")

# ============================== Discord SYSTEM MODELS ==============================
class PollVoteHistory(Base):
    __tablename__ = 'poll_vote_history'

    id = Column(Integer, primary_key=True, autoincrement=True)
    wot_event_id = Column(Integer, ForeignKey('event.wot_event_id'), nullable=False, index=True)
    voted_at = Column(DateTime, default=datetime.now)

    discord_message_id = Column(Integer, nullable=False, index=True)
    poll_answer_id = Column(Integer, nullable=False)
    user_id = Column(Integer, nullable=False, index=True)
    username = Column(String, nullable=True)
    vote_action = Column(String, nullable=False)  # 'add' or 'remove'
    answer_text = Column(String, nullable=True)

    # Relationship to event
    event = relationship("Event", back_populates="poll_votes")

# Create indexes
Index('idx_poll_history_composite', PollVoteHistory.wot_event_id, PollVoteHistory.user_id, PollVoteHistory.poll_answer_id)


# ============================== Schedule SYSTEM MODELS ==============================
class ScheduledTask(Base):
    __tablename__ = "scheduled_tasks"
    __table_args__ = (
        CheckConstraint('date >= CURRENT_DATE', name='chk_schedule_date_future'),
        CheckConstraint("start_time ~ '^[0-2][0-9]:[0-5][0-9]$'", name='chk_scheduled_start_time_format'),
        CheckConstraint("end_time ~ '^[0-2][0-9]:[0-5][0-9]$'", name='chk_scheduled_end_time_format'),
    )

    id = Column(Integer, primary_key=True, autoincrement=True)
    wot_event_id = Column(Integer, ForeignKey('event.wot_event_id'), nullable=True, index=True)
    date = Column(Date, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    action = Column(String, nullable=True)

    # Audit trail fields
    created_at = Column(DateTime, default=datetime.now)
    created_by = Column(String, nullable=True)
    moved_at = Column(DateTime, nullable=True)
    moved_by = Column(String, nullable=True)
    deleted_at = Column(DateTime, nullable=True)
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
        CheckConstraint("start_time ~ '^[0-2][0-9]:[0-5][0-9]$'", name='chk_schedule_start_time_format'),
        CheckConstraint("end_time ~ '^[0-2][0-9]:[0-5][0-9]$'", name='chk_schedule_end_time_format'),
    )

    id = Column(Integer, primary_key=True, autoincrement=True)
    reserve_id = Column(Integer, ForeignKey("reserves.id"), nullable=False)
    day_of_week = Column(Integer, nullable=False)   # 0=Monday … 6=Sunday
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)

    reserve = relationship("Reserve", back_populates="schedules")

class ScheduledReserve(ScheduledTask):
    __tablename__ = "scheduled_reserves"

    # Move request fields (temporary storage during move validation)
    # new_reserve_id = Column(Integer, ForeignKey("reserves.id"), nullable=True)
    # new_date = Column(Date, nullable=True)
    # new_start_time = Column(Time, nullable=True)
    # new_end_time = Column(Time, nullable=True)

    reserve_id = Column(Integer, ForeignKey("reserves.id"), nullable=False)
    reserve = relationship("Reserve", back_populates="scheduled_reserves", foreign_keys=[reserve_id])
    # new_reserve = relationship("Reserve", foreign_keys=[new_reserve_id])
