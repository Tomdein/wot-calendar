import json
from datetime import datetime
from typing import Dict, Tuple, Set

from fastapi import WebSocket

# Store active connections
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[WebSocket, Tuple[str | None, str]] = {} # WebSocket -> (nick, token)
        self.online_users: Set[str] = set()

    async def connect(self, websocket: WebSocket, client_token: str, nick: str):
        await websocket.accept()
        
        self.active_connections[websocket] = (nick, client_token)
        self.online_users.add(nick)
        # print(f"Client connected: {client_token}")
                
        await self._broadcast_online_users()

    async def disconnect(self, websocket: WebSocket):
        conn = self.active_connections.pop(websocket, None)

        if conn:
            print(f"Client '{conn[0] if conn[0] else 'unknown'}' disconnected: {conn[1] if conn[1] else 'unknown'}")

            if conn[0] in self.online_users:
                self.online_users.remove(conn[0])
            await self._broadcast_online_users()
                

    async def _broadcast_online_users(self):
        message = json.dumps({
            "type": "users_list",
            "users": list(self.online_users),
            "count": len(self.online_users),
            "timestamp": datetime.now().isoformat(),
        })
        await self.broadcast(message)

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
            self.disconnect(conn)
                
ws_manager = ConnectionManager()
