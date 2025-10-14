
import time
import json
from datetime import datetime
import asyncio

from sqlalchemy.orm import Session

from database.schemas import ReserveSchedule, ReservationRequest, ReservationMoveRequest, ReservationDeleteRequest
from database.models import Reserve, ReserveWeekSchedule, Reservation

# Reservation status constants
class ReservationStatus:
    SCHEDULED = "scheduled"  # Future reservation, not yet active
    ACTIVE = "active"       # Currently ongoing reservation  
    COMPLETED = "completed" # Successfully finished reservation
    EXPIRED = "expired"     # Reservation time passed without completion
    DELETED = "deleted"     # Cancelled/deleted reservation

# Active states that should be considered for scheduling conflicts
CONFLICT_STATES = [ReservationStatus.SCHEDULED, ReservationStatus.ACTIVE]

def create_default_reserves(db):
    reserve_types_data = json.load(open("../../reserve_types.json", "r", encoding="utf_8"))  # type: ignore
    reserve_types = reserve_types_data["reserve_types"]
    for rt in reserve_types:
        reserve = Reserve(name=rt, exclusive_group=0)  # Default to group 0 (no exclusivity)
        db.add(reserve)

def get_default_reserve_schedules_json():
    """Load and return default reserve schedules from JSON file"""
    import os
    
    json_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "..", "default_reserve_schedule.json")
    
    if not os.path.exists(json_path):
        raise FileNotFoundError(f"Default schedule file not found: {json_path}")
    
    try:
        with open(json_path, "r", encoding="utf-8") as f:
            schedule_data = json.load(f)
        return schedule_data
    except Exception as e:
        raise Exception(f"Failed to load default schedules JSON: {e}")

def load_default_reserve_schedules(db: Session):
    """Load default reserve schedules from JSON if reserves table is empty or on user request"""
    
    # Check if reserves already exist
    existing_reserves = db.query(Reserve).count()
    if existing_reserves > 0:
        print("⏭️  Reserves already exist, skipping default schedule loading")
        return
    
    try:
        schedule_data = get_default_reserve_schedules_json()
        
        print("📅 Loading default reserve schedules...")
        
        for reserve_config in schedule_data["default_reserves"]:
            # Create the reserve schedule using existing function
            schedule = ReserveSchedule(**reserve_config)
            reserve = create_reserve_with_schedule(db, schedule)
            print(f"✅ Created reserve: {reserve.name} with {len(schedule.slots)} time slots")
        
        print("🎉 Default reserve schedules loaded successfully!")
        
    except Exception as e:
        print(f"❌ Error loading default schedules: {e}")
        db.rollback()
        raise

def reload_default_schedules(db: Session, force: bool = False):
    """Reload default schedules, optionally forcing overwrite of existing data"""
    
    if not force:
        existing_reserves = db.query(Reserve).count()
        if existing_reserves > 0:
            raise ValueError("Reserves already exist. Use force=True to overwrite existing data.")
    
    # Clear existing reserves and schedules if forcing reload
    if force:
        print("🗑️  Clearing existing reserves and schedules...")
        db.query(ReserveWeekSchedule).delete()
        db.query(Reserve).delete()
        db.commit()
    
    # Load defaults using the separated function
    try:
        schedule_data = get_default_reserve_schedules_json()
        
        print("📅 Loading default reserve schedules...")
        
        for reserve_config in schedule_data["default_reserves"]:
            # Create the reserve schedule using existing function
            schedule = ReserveSchedule(**reserve_config)
            reserve = create_reserve_with_schedule(db, schedule)
            print(f"✅ Created reserve: {reserve.name} with {len(schedule.slots)} time slots")
        
        print("🎉 Default reserve schedules reloaded successfully!")
        
    except Exception as e:
        print(f"❌ Error reloading default schedules: {e}")
        db.rollback()
        raise

def create_reserve_with_schedule(db, schedule: ReserveSchedule):
    # Create reserve
    reserve = Reserve(
        name=schedule.reserve_name,
        max_daily_capacity=schedule.max_daily_capacity,
        exclusive_group=schedule.exclusive_group
    )
    db.add(reserve)
    db.flush()  # assign reserve.id

    # Add slots
    for slot in schedule.slots:
        db.add(ReserveWeekSchedule(
            reserve_id=reserve.id,
            day_of_week=slot.day_of_week,
            start_time=time.fromisoformat(slot.start_time),
            end_time=time.fromisoformat(slot.end_time),
        ))

    db.commit()
    db.refresh(reserve)
    return reserve

def get_reserves_schedules(db: Session, reserves_name: str | None) -> list:
    """Get the schedules for a specific reserve."""
    if not reserves_name:
        return db.query(ReserveWeekSchedule).join(Reserve).all()
    else:
        if isinstance(reserves_name, str):
            reserves_name = [reserves_name]
        return (
            db.query(ReserveWeekSchedule)
            .join(Reserve)
            .filter(Reserve.name.in_(reserves_name))
            .all()
        )

# def validate_reserve(db, reserve_name: str, weekday: int, request_time: str) -> bool:
#     req_time = time.fromisoformat(request_time)

#     slots = (
#         db.query(ReserveWeekSchedule)
#         .join(Reserve)
#         .filter(Reserve.name == reserve_name, ReserveWeekSchedule.day_of_week == weekday)
#         .all()
#     )

#     if not slots:
#         raise ValueError(f"No schedule found for {reserve_name} on weekday={weekday}")

#     for slot in slots:
#         if slot.start_time <= slot.end_time:
#             if slot.start_time <= req_time <= slot.end_time:
#                 return True
#         else:  # overnight case (e.g., 22:00 -> 02:00)
#             if req_time >= slot.start_time or req_time <= slot.end_time:
#                 return True

#     raise ValueError(f"Reserve '{reserve_name}' not available on weekday={weekday} at {request_time}")

def fits_in_schedule(reserve, req_date, start, end):
    weekday = req_date.weekday()  # 0=Mon
    for slot in reserve.schedules:
        if slot.day_of_week == weekday:
            if slot.start_time <= slot.end_time:
                if slot.start_time <= start <= slot.end_time:
                    return True
            else:  # overnight case (e.g., 22:00 -> 02:00)
                if start >= slot.start_time or start <= slot.end_time:
                    return True
    return False

def overlaps(existing_start, existing_end, new_start, new_end):
    return max(existing_start, new_start) < min(existing_end, new_end)

def reserve_slot(db: Session, request: ReservationRequest):
    reserve = db.query(Reserve).filter_by(name=request.reserve_name).first()
    if not reserve:
        raise ValueError(f"Reserve {request.reserve_name} not found")

    start_t = time.fromisoformat(request.start_time)
    end_t = time.fromisoformat(request.end_time)

    # 1. Check schedule
    if not fits_in_schedule(reserve, request.date, start_t, end_t):
        raise ValueError("Requested time does not fit in weekly schedule")

    # 2. Check daily capacity
    day_reservations = (
        db.query(Reservation)
        .filter(
            Reservation.reserve_id == reserve.id, 
            Reservation.date == request.date,
            Reservation.status.in_(CONFLICT_STATES)
        )
        .count()
    )
    if day_reservations >= reserve.max_daily_capacity:
        raise ValueError("Daily capacity exceeded")

    # 3. Check exclusive group overlaps
    if reserve.exclusive_group > 0:
        # Get all reserves in the same exclusive group
        group_reserves = (
            db.query(Reserve)
            .filter(Reserve.exclusive_group == reserve.exclusive_group)
            .all()
        )
        
        # Check for overlapping reservations in any reserve of the same exclusive group
        for group_reserve in group_reserves:
            overlapping_reservations = (
                db.query(Reservation)
                .filter(
                    Reservation.reserve_id == group_reserve.id,
                    Reservation.date == request.date,
                    Reservation.status.in_(CONFLICT_STATES)
                )
                .all()
            )
            for res in overlapping_reservations:
                if overlaps(res.start_time, res.end_time, start_t, end_t):
                    raise ValueError(f"Reservation overlaps with existing reservation in exclusive group {reserve.exclusive_group}")

    # 4. Save reservation
    reservation = Reservation(
        reserve_id=reserve.id,
        date=request.date,
        start_time=start_t,
        end_time=end_t,
        created_at=datetime.now(),
        created_by=request.created_by,
    )

    db.add(reservation)
    db.commit()
    db.refresh(reservation)

    # Note: job_id should be set by the caller after scheduling the job
    return reservation

def move_reservation(db: Session, request: ReservationMoveRequest):
    """Move a reservation to a new time (same reserve type)"""
    # Find the reservation
    reservation = db.query(Reservation).filter_by(id=request.reservation_id).first()
    if not reservation:
        raise ValueError(f"Reservation {request.reservation_id} not found")
    
    if reservation.status not in [ReservationStatus.SCHEDULED]:
        raise ValueError(f"Reservation {request.reservation_id} is not in a movable state")
    
    # Get the current reserve (we keep the same reserve type)
    current_reserve = reservation.reserve
    
    # Parse new times
    start_t = time.fromisoformat(request.new_start_time)
    end_t = time.fromisoformat(request.new_end_time)
    
    # Validate the new slot
    # 1. Check schedule
    if not fits_in_schedule(current_reserve, request.new_date, start_t, end_t):
        raise ValueError("Requested time does not fit in weekly schedule")
    
    # 2. Check daily capacity (excluding current reservation)
    day_reservations = (
        db.query(Reservation)
        .filter(
            Reservation.reserve_id == current_reserve.id, 
            Reservation.date == request.new_date,
            Reservation.status.in_(CONFLICT_STATES),
            Reservation.id != request.reservation_id  # Exclude current reservation
        )
        .count()
    )
    if day_reservations >= current_reserve.max_daily_capacity:
        raise ValueError("Daily capacity exceeded")
    
    # 3. Check exclusive group overlaps (excluding current reservation)
    if current_reserve.exclusive_group > 0:
        group_reserves = (
            db.query(Reserve)
            .filter(Reserve.exclusive_group == current_reserve.exclusive_group)
            .all()
        )
        
        for group_reserve in group_reserves:
            overlapping_reservations = (
                db.query(Reservation)
                .filter(
                    Reservation.reserve_id == group_reserve.id,
                    Reservation.date == request.new_date,
                    Reservation.status.in_(CONFLICT_STATES),
                    Reservation.id != request.reservation_id  # Exclude current reservation
                )
                .all()
            )
            for res in overlapping_reservations:
                if overlaps(res.start_time, res.end_time, start_t, end_t):
                    raise ValueError(f"Reservation overlaps with existing reservation in exclusive group {current_reserve.exclusive_group}")
    
    # If validation passes, execute the move
    old_job_id = reservation.job_id  # Store old job_id for potential cleanup
    reservation.date = request.new_date
    reservation.start_time = start_t
    reservation.end_time = end_t
    reservation.moved_at = datetime.now()
    reservation.moved_by = request.moved_by
    # Note: job_id should be updated by the caller after rescheduling the job
    
    db.commit()
    return reservation, old_job_id  # Return old job_id for cleanup


def delete_reservation(db: Session, request: ReservationDeleteRequest):
    """Delete a reservation immediately"""
    reservation = db.query(Reservation).filter_by(id=request.reservation_id).first()
    if not reservation:
        raise ValueError(f"Reservation {request.reservation_id} not found")
    
    if reservation.status not in [ReservationStatus.SCHEDULED]:
        raise ValueError(f"Reservation {request.reservation_id} is not in a deletable state")
    
    # Mark as deleted for audit trail
    old_job_id = reservation.job_id  # Store job_id for cleanup
    reservation.status = ReservationStatus.DELETED
    reservation.deleted_at = datetime.now()
    reservation.deleted_by = request.deleted_by
    reservation.delete_reason = request.reason
    reservation.job_id = None  # Clear job_id since it's deleted
    
    db.commit()
    return reservation, old_job_id  # Return old job_id for cleanup

# def update_reservation_states(db: Session):
#     """Update reservation states based on current date/time"""
#     now = datetime.now()
#     today = now.date()
#     current_time = now.time()
    
#     # Mark past scheduled reservations as expired if they haven't started
#     expired_reservations = (
#         db.query(Reservation)
#         .filter(
#             Reservation.status == ReservationStatus.SCHEDULED,
#             Reservation.date < today
#         )
#         .all()
#     )
    
#     for reservation in expired_reservations:
#         reservation.status = ReservationStatus.EXPIRED
    
#     # Mark past scheduled reservations from today as expired if start time has passed
#     today_expired = (
#         db.query(Reservation)
#         .filter(
#             Reservation.status == ReservationStatus.SCHEDULED,
#             Reservation.date == today,
#             Reservation.start_time < current_time
#         )
#         .all()
#     )
    
#     for reservation in today_expired:
#         reservation.status = ReservationStatus.EXPIRED
    
#     # Mark active reservations as completed if end time has passed
#     completed_reservations = (
#         db.query(Reservation)
#         .filter(
#             Reservation.status == ReservationStatus.ACTIVE,
#             Reservation.date < today
#         )
#         .all()
#     )
    
#     for reservation in completed_reservations:
#         reservation.status = ReservationStatus.COMPLETED
    
#     # Mark today's active reservations as completed if end time has passed
#     today_completed = (
#         db.query(Reservation)
#         .filter(
#             Reservation.status == ReservationStatus.ACTIVE,
#             Reservation.date == today,
#             Reservation.end_time < current_time
#         )
#         .all()
#     )
    
#     for reservation in today_completed:
#         reservation.status = ReservationStatus.COMPLETED
    
#     db.commit()

def activate_reservation(db: Session, reservation_id: int, activated_by: str = None):
    """Manually activate a scheduled reservation"""
    reservation = db.query(Reservation).filter_by(id=reservation_id).first()
    if not reservation:
        raise ValueError(f"Reservation {reservation_id} not found")
    
    if reservation.status != ReservationStatus.SCHEDULED:
        raise ValueError(f"Reservation {reservation_id} is not scheduled")
    
    reservation.status = ReservationStatus.ACTIVE
    # if activated_by:
    #     reservation.moved_by = activated_by  # Reuse moved_by for activation tracking
    #     reservation.moved_at = datetime.now()
    
    db.commit()
    return reservation

def complete_reservation(db: Session, reservation_id: int, completed_by: str = None):
    """Manually complete an active reservation"""
    reservation = db.query(Reservation).filter_by(id=reservation_id).first()
    if not reservation:
        raise ValueError(f"Reservation {reservation_id} not found")
    
    if reservation.status not in [ReservationStatus.SCHEDULED, ReservationStatus.ACTIVE]:
        raise ValueError(f"Reservation {reservation_id} is not active or scheduled")
    
    reservation.status = ReservationStatus.COMPLETED
    # if completed_by:
    #     reservation.moved_by = completed_by  # Reuse moved_by for completion tracking
    #     reservation.moved_at = datetime.now()
    
    db.commit()
    return reservation

def get_reservations_by_status(db: Session, status: str):
    """Get all reservations with a specific status"""
    return db.query(Reservation).filter_by(status=status).all()

def get_active_reservations(db: Session):
    """Get all currently active reservations"""
    return db.query(Reservation).filter_by(status=ReservationStatus.ACTIVE).all()

def get_scheduled_reservations(db: Session):
    """Get all scheduled (future) reservations"""
    return db.query(Reservation).filter_by(status=ReservationStatus.SCHEDULED).all()

def get_completed_reservations(db: Session):
    """Get all completed reservations"""
    return db.query(Reservation).filter_by(status=ReservationStatus.COMPLETED).all()

def get_expired_reservations(db: Session):
    """Get all expired reservations"""
    return db.query(Reservation).filter_by(status=ReservationStatus.EXPIRED).all()

def get_deleted_reservations(db: Session):
    """Get all deleted reservations (for audit trail)"""
    return db.query(Reservation).filter_by(status=ReservationStatus.DELETED).all()

def update_reservation_job_id(db: Session, reservation_id: int, job_id: str):
    """Update the job_id for a reservation"""
    reservation = db.query(Reservation).filter_by(id=reservation_id).first()
    if not reservation:
        raise ValueError(f"Reservation {reservation_id} not found")
    
    reservation.job_id = job_id
    db.commit()
    return reservation

def get_reservation_by_job_id(db: Session, job_id: str):
    """Get reservation by its job_id"""
    return db.query(Reservation).filter_by(job_id=job_id).first()

# def clear_reservation_job_id(db: Session, reservation_id: int):
#     """Clear the job_id for a reservation (when job is completed/cancelled)"""
#     reservation = db.query(Reservation).filter_by(id=reservation_id).first()
#     if not reservation:
#         raise ValueError(f"Reservation {reservation_id} not found")
    
#     reservation.job_id = None
#     db.commit()
#     return reservation

def get_reservations_with_jobs(db: Session):
    """Get all reservations that have scheduled jobs"""
    return db.query(Reservation).filter(Reservation.job_id.isnot(None)).all()

def handle_reload_schedules_request(db: Session, force: bool = False):
    """Handle reload schedules request from API"""
    try:
        reload_default_schedules(db, force=force)
        return {"status": "success", "message": "Default schedules reloaded successfully"}
    except ValueError as e:
        return {"status": "error", "message": str(e)}
    except Exception as e:
        return {"status": "error", "message": f"Failed to reload schedules: {e}"}

def get_default_schedules_for_api():
    """Get default schedules JSON for API/frontend consumption"""
    try:
        schedule_data = get_default_reserve_schedules_json()
        return {"status": "success", "data": schedule_data}
    except Exception as e:
        return {"status": "error", "message": f"Failed to get default schedules: {e}"}
