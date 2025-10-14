from pydantic import BaseModel, Field, FutureDatetime, HttpUrl
from pyparsing import Enum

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
