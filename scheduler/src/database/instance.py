import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from dotenv import load_dotenv
load_dotenv()

from models import Base

DATABASE_SCHEDULER_URL = os.getenv("DATABASE_SCHEDULER_URL")

engine = create_engine(DATABASE_SCHEDULER_URL, echo=True, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

# Create tables if they don't exist
Base.metadata.create_all(engine)

# Dependency
from typing import Generator


def get_db() -> Generator:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
