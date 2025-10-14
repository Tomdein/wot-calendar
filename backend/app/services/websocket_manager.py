import json
from datetime import datetime, date
from typing import Dict, Tuple, Set

from fastapi import WebSocket

def json_serialize_date(obj):
    """JSON serializer for objects not serializable by default json code"""

    if isinstance(obj, (datetime, date)):
        return obj.isoformat()
    raise TypeError ("Type %s not serializable" % type(obj))

# Store active connections
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[WebSocket, Tuple[str | None, str]] = {} # WebSocket -> (nick, token)

    async def connect(self, websocket: WebSocket, client_token: str, nick: str):
        await websocket.accept()

        self.active_connections[websocket] = (nick, client_token)


    async def disconnect(self, websocket: WebSocket):
        conn = self.active_connections.pop(websocket, None)

        if conn:
            print(f"Client '{conn[0] if conn[0] else 'unknown'}' disconnected: {conn[1] if conn[1] else 'unknown'}")
            return conn

        return None


    async def broadcast(self, message: str):
        # Send to all connections
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception as e:
                print(f"Error sending message: {e}")
                disconnected.append(connection)

        # Clean up any failed connections
        for conn in disconnected:
            await self.disconnect(conn)


class ConnectionManagerGeneral(ConnectionManager):
    def __init__(self):
        super().__init__()
        self.online_users: Set[str] = set()

    async def connect(self, websocket: WebSocket, client_token: str, nick: str):
        await super().connect(websocket, client_token, nick)

        self.online_users.add(nick)
        await self._broadcast_online_users()

    async def disconnect(self, websocket: WebSocket):
        conn = await super().disconnect(websocket)

        print(conn)

        if conn and conn[0] in self.online_users:
            self.online_users.remove(conn[0])

        await self._broadcast_online_users()

    async def _broadcast_online_users(self):
        print(f"Broadcasting online users: {self.online_users}")
        message = json.dumps({
            "type": "users_online",
            "users": list(self.online_users),
            "count": len(self.online_users),
            "timestamp": datetime.now().isoformat(),
        }, default=json_serialize_date)
        await self.broadcast(message)

class ConnectionManagerEvents(ConnectionManager):
    async def broadcast_events_update(self, events = None):
        if not isinstance(events, list):
            events = [events] if events is not None else []

        print(f"Broadcasting events update: {events}")
        message = json.dumps({
            "type": "events",
            "action": "update",
            "events": events if events is not None else [],  # Use provided events or empty list
            "timestamp": datetime.now().isoformat(),
        }, default=json_serialize_date)
        await self.broadcast(message)

    async def broadcast_events_delete(self, event_ids = None):
        if not isinstance(event_ids, list):
            event_ids = [event_ids] if event_ids is not None else []

        message = json.dumps({
            "type": "events",
            "action": "delete",
            "event_ids": event_ids,
            "timestamp": datetime.now().isoformat(),
        }, default=json_serialize_date)
        await self.broadcast(message)

ws_manager_general = ConnectionManagerGeneral()
ws_manager_events = ConnectionManagerEvents()
