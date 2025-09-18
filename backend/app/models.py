from sqlalchemy import Column, Integer, String, Date
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    nick = Column(String, unique=True, nullable=False, index=True)


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False, index=True)
    time = Column(String, nullable=False) # HH:MM (24h)
    commander = Column(String, nullable=False)
    type = Column(String, nullable=False)
    created_by = Column(String, nullable=False)
    created_at = Column(Integer, nullable=False)
    last_modified_by = Column(String, nullable=True)
    last_modified_at = Column(Integer, nullable=True)
    discord_url = Column(String, nullable=True)
    image_url = Column(String, nullable=True)
    message = Column(String, nullable=True)
