# # NOT NEEDED - THIS IS A "MODULE" - DO NOT RUN THIS FILE DIRECTLY
# # Set PYTHONPATH from .env file
# from dotenv import load_dotenv
# load_dotenv(override=True)

# import os
# import sys
# sys.path.append(os.getenv("PYTHONPATH"))
# # NOT NEEDED - THIS IS A "MODULE" - DO NOT RUN THIS FILE DIRECTLY


import logging
from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.ext.declarative import declarative_base

from wot_calendar_config.database import settings_database

logger = logging.getLogger(__name__)


# PostgreSQL async engine
engine = create_async_engine(settings_database.database_url, echo=False)

SessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False
)
Base = declarative_base()

async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

async def drop_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

async def create_default_event_types():
    from database import models
    from sqlalchemy import select
    import json
    if settings_database.init_event_types_file:
        with open(settings_database.init_event_types_file, 'r', encoding='utf-8') as f:
            event_types_data = json.load(f)
        async with SessionLocal() as session:
            for et in event_types_data:
                result = await session.execute(
                    select(models.EventTypes).filter(models.EventTypes.id == et["id"])
                )
                existing = result.scalar_one_or_none()
                if not existing:
                    new_event_type = models.EventTypes(
                        id=et["id"],
                        name=et["name"],
                        name_short=et["name_short"],
                        color=et["color"],
                        image_url=et["image_url"]
                    )
                    session.add(new_event_type)
            await session.commit()

    else:
        logger.warning("No INIT_EVENT_TYPES_FILE specified; skipping default event types creation.")

async def create_default_users():
    from database import models
    from sqlalchemy import select
    import json
    if settings_database.init_users_file:
        with open(settings_database.init_users_file, 'r', encoding='utf-8') as f:
            users_data = json.load(f)
        async with SessionLocal() as session:
            for user in users_data:
                result = await session.execute(
                    select(models.User).filter(models.User.id == user["id"])
                )
                existing = result.scalar_one_or_none()
                if not existing:
                    new_user = models.User(
                        id=user["id"],
                        nick=user["nick"],
                        admin=user["admin"],
                        superadmin=user["superadmin"]
                    )
                    session.add(new_user)
                else:
                    # Update existing user admin/superadmin status
                    existing.nick = user["nick"]
                    existing.admin = user["admin"]
                    existing.superadmin = user["superadmin"]
            await session.commit()

    else:
        logger.warning("No INIT_USERS_FILE specified; skipping default users creation.")

# Create database tables if they don't exist
async def init_db():
    await create_tables()

async def reinit_db():
    await drop_db()
    await init_db()

# Async Dependency
from typing import AsyncGenerator


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with SessionLocal() as db:
        try:
            yield db
        finally:
            await db.close()

## Example usage:
# async def main():
#     await init_db()
#     async with get_db() as db:
#         user = await create_user(db, {"name": "John", "email": "john@example.com"})
#         print(user)
