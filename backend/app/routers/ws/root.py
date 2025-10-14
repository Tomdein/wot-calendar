# from datetime import date
# from typing import List, Optional
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
# from sqlalchemy.orm import Session

# from app import schemas, models
# from app.config import settings
# from app.database import get_db
# from app.services.adminlist import admin_list

from app.services.websocket_manager import ws_manager_general

router = APIRouter(prefix="/ws", tags=["WebSocket Info"])

@router.websocket("/general")
async def online_users(websocket: WebSocket, token = Query(..., description="User token"), nick = Query(..., description="User nickname")):
    if not token:
        await websocket.close(code=1008)  # Policy Violation
        return

    if nick is None or nick.strip() == "" or nick.lower() == "null":
        nick = "Anonymous"

    print("WebSocket connection attempt", nick)

    await ws_manager_general.connect(websocket, token, nick)
    try:
        while True:
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        await ws_manager_general.disconnect(websocket)
