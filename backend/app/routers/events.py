from typing import List
from fastapi import APIRouter

from config.backend import settings_backend

router = APIRouter(prefix="/events", tags=["events"])

# ---- Event types ----
@router.get("/types", response_model=List[str])
def get_types():
    return settings_backend.event_types
