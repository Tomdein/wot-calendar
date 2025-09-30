from sqlalchemy import (
    Column, Integer, String, ForeignKey, Time, Date, DateTime
)
from sqlalchemy.orm import relationship, declarative_base
from datetime import datetime

Base = declarative_base()

class Reserve(Base):
    __tablename__ = "reserves"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, unique=True, nullable=False)
    max_daily_capacity = Column(Integer, nullable=False, default=1)  # rate limiting
    exclusive_group = Column(Integer, nullable=False, default=0)

    schedules = relationship("ReserveWeekSchedule", back_populates="reserve", cascade="all, delete-orphan")
    reservations = relationship("Reservation", back_populates="reserve", cascade="all, delete-orphan")

class ReserveWeekSchedule(Base):
    __tablename__ = "reserve_week_schedule"

    id = Column(Integer, primary_key=True, autoincrement=True)
    reserve_id = Column(Integer, ForeignKey("reserves.id"), nullable=False)
    day_of_week = Column(Integer, nullable=False)   # 0=Monday … 6=Sunday
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)

    reserve = relationship("Reserve", back_populates="schedules")

class Reservation(Base):
    __tablename__ = "reservations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    reserve_id = Column(Integer, ForeignKey("reserves.id"), nullable=False)
    date = Column(Date, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    
    # Audit trail fields
    created_at = Column(DateTime, default=datetime.now)
    created_by = Column(String, nullable=True)
    moved_at = Column(DateTime, nullable=True)
    moved_by = Column(String, nullable=True)
    deleted_at = Column(DateTime, nullable=True)
    deleted_by = Column(String, nullable=True)
    
    # Status tracking  
    status = Column(String, nullable=False, default="scheduled")  # scheduled, active, completed, expired, deleted
    job_id = Column(String, nullable=True)  # APScheduler job ID for scheduled reservations
    
    # Move request fields (temporary storage during move validation)
    # new_reserve_id = Column(Integer, ForeignKey("reserves.id"), nullable=True)
    # new_date = Column(Date, nullable=True)
    # new_start_time = Column(Time, nullable=True)
    # new_end_time = Column(Time, nullable=True)
    
    # Delete request fields
    delete_reason = Column(String, nullable=True)

    reserve = relationship("Reserve", back_populates="reservations", foreign_keys=[reserve_id])
    # new_reserve = relationship("Reserve", foreign_keys=[new_reserve_id])
