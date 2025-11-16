# Set PYTHONPATH from .env file
from dotenv import load_dotenv
load_dotenv(override=True)

import os
import sys
sys.path.append(os.getenv("PYTHONPATH"))


import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from database.database import init_db, reinit_db, create_default_event_types, create_default_users
from wot_calendar_config.backend import settings_backend

from .services.discord_pubsub import discord_pubsub
from .services.scheduler_pubsub import scheduler_pubsub
from .services.services_availability import services_availability
from .services.userlist import user_list

# All the endpoints are here
import app.routers as routers

async def handle_discord_event_update(message):
    print("Handling discord event update")
    print("Received event update:", json.loads(json.loads(message["data"])["event"])["votes"])

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Before backend starts
    # await reinit_db()f
    await init_db()

    # # Uncomment to refill the table on startup
    # # create default event types
    # await create_default_event_types()

    # # create default users
    # await create_default_users()

    await user_list.async_init()

    await discord_pubsub.async_init()
    await discord_pubsub.subscribe("discord_event_update", "discord:event_update", handle_discord_event_update)
    await scheduler_pubsub.async_init()
    await services_availability.async_init()

    yield

    # After backend stops
    await services_availability.async_deinit()
    await scheduler_pubsub.async_deinit()
    await discord_pubsub.async_deinit()

app = FastAPI(title="Calendar Backend", version="1.0.0", lifespan=lifespan)

# Include all routers
app.include_router(routers.root.router)
app.include_router(routers.events_root.router)
app.include_router(routers.events_edits.router)
app.include_router(routers.events_types.router)
app.include_router(routers.dev.router)
app.include_router(routers.management_events.router)
app.include_router(routers.management_ws.router)
app.include_router(routers.ws_root.router)
app.include_router(routers.ws_events.router)
app.include_router(routers.schedule.router)
app.include_router(routers.teams.router)
app.include_router(routers.users.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings_backend.get_cors_origins_list(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
