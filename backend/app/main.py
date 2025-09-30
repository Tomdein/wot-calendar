from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import json
from contextlib import asynccontextmanager

from .config import settings
from .services.discord_pub import publisher

# All the endpoints are here
import app.routers as routers

# Everything before yield is startup, after yield is shutdown: https://fastapi.tiangolo.com/advanced/events/#async-context-manager
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Connect Redis when backend starts
    await publisher.connect()
    yield
    # Disconnect Redis when backend stops
    await publisher.disconnect()

app = FastAPI(title="Calendar Backend", version="1.0.0", lifespan=lifespan)

# Include all routers
app.include_router(routers.root.router)
app.include_router(routers.legacy.router)
app.include_router(routers.events.router)
app.include_router(routers.dev.router)
app.include_router(routers.management_events.router)
app.include_router(routers.management_ws.router)
app.include_router(routers.ws_root.router)
app.include_router(routers.ws_events.router)
app.include_router(routers.ws_schedule.router)
# app.include_router(routers.ws_discord.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_cors_origins_list(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
