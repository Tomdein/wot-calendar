from pydantic import BaseModel, Field, FutureDatetime
from enum import Enum

# ===================================== REDIS SCHEMAS =====================================
class ReserveTypeEnum(str, Enum):
    battle_payments = 'BATTLE_PAYMENTS'
    additional_briefing = 'ADDITIONAL_BRIEFING'
    artillery_strike = 'ARTILLERY_STRIKE'
    high_capacity_transport = 'HIGH_CAPACITY_TRANSPORT'
    inspiration = 'INSPIRATION'
    military_maneuvers = 'MILITARY_MANEUVERS'
    requisition = 'REQUISITION'
    tactical_training = 'TACTICAL_TRAINING'

class ReserveStatusEnum(str, Enum):
    scheduled = 'SCHEDULED'
    active = 'ACTIVE'
    used = 'USED'
    cancelled = 'CANCELLED'

class WGAPIRequest(BaseModel):
    endpoint: str

class ReserveActivateRequest(BaseModel):
    reserve_level: int = Field(ge=1, le=10)
    reserve_type: ReserveTypeEnum

class ReserveCreditSmallSchedule(BaseModel):
    scheduled_time: FutureDatetime  # ISO 8601 format

# ===================================== DB SCHEMAS =====================================
from pydantic import field_validator
from typing import List
from datetime import time, date

class TimeSlot(BaseModel):
    day_of_week: int
    start_time: str  # "HH:MM"
    end_time: str    # "HH:MM"

    @field_validator("day_of_week")
    def validate_day(cls, v):
        if not (0 <= v <= 6):
            raise ValueError("day_of_week must be between 0 (Monday) and 6 (Sunday)")
        return v

    @field_validator("end_time")
    def validate_times(cls, v, values):
        if "start_time" in values:
            st = time.fromisoformat(values["start_time"])
            et = time.fromisoformat(v)
            if st == et:
                raise ValueError("start_time and end_time cannot be equal")
        return v

# class ReserveSchedule(BaseModel):
#     event_name: str
#     slots: List[TimeSlot]

class ReserveSchedule(BaseModel):
    reserve_name: str
    max_daily_capacity: int
    exclusive_group: int
    slots: List[TimeSlot]

class ReservationRequest(BaseModel):
    reserve_name: str
    date: date
    start_time: str
    end_time: str
    created_by: str = None

class ReservationMoveRequest(BaseModel):
    reservation_id: int
    new_date: date
    new_start_time: str
    new_end_time: str
    moved_by: str = None

class ReservationDeleteRequest(BaseModel):
    reservation_id: int
    reason: str = None
    deleted_by: str = None
