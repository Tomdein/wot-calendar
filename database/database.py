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

from config.database import settings_database

logger = logging.getLogger(__name__)


# PostgreSQL async engine
engine = create_async_engine(settings_database.database_url, echo=False)

SessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False
)
Base = declarative_base()

async def reinit_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

# Create database tables if they don't exist
async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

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
