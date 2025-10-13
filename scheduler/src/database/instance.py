from dotenv import load_dotenv
load_dotenv()

import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from models import Base

DATABASE_SCHEDULER_URL = os.getenv("DATABASE_SCHEDULER_URL")


engine = create_engine(DATABASE_SCHEDULER_URL, echo=True, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

# Create tables if they don't exist
Base.metadata.create_all(engine)

# Initialize default reserve schedules if tables are empty
def init_default_schedules():
    from database import load_default_reserve_schedules
    db = SessionLocal()
    try:
        load_default_reserve_schedules(db)
    finally:
        db.close()

init_default_schedules()

# Dependency
from typing import Generator


def get_db() -> Generator:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
