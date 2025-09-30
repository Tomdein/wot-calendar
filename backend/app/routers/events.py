from typing import List
from fastapi import APIRouter

from app.config import settings

router = APIRouter(prefix="/events", tags=["events"])

# ---- Event types ----
@router.get("/types", response_model=List[str])
def get_types():
    return settings.event_types
