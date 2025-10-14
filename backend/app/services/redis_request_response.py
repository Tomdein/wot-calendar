import asyncio
import json
import uuid
import redis.asyncio as redis
from typing import Optional, Any
import os
from dotenv import load_dotenv

load_dotenv()

REDIS_URL = os.getenv("REDIS_URL")

class RedisRequestResponse:
    def __init__(self):
        self.redis_client = None
        self.response_futures = {}
    
    async def connect(self):
        """Connect to Redis"""
        if not self.redis_client:
            self.redis_client = redis.Redis.from_url(REDIS_URL)
            # Start listening for responses
            asyncio.create_task(self._response_listener())
    
    async def _response_listener(self):
        """Listen for responses on the response channel"""
        pubsub = self.redis_client.pubsub()
        await pubsub.subscribe("scheduler:responses")
        
        async for message in pubsub.listen():
            if message["type"] == "message":
                try:
                    data = json.loads(message["data"].decode('utf-8'))
                    request_id = data.get("request_id")
                    
                    if request_id in self.response_futures:
                        future = self.response_futures.pop(request_id)
                        if not future.done():
                            future.set_result(data.get("response"))
                except Exception as e:
                    print(f"Error processing response: {e}")
    
    async def request(self, channel: str, request_data: dict, timeout: int = 5) -> Optional[Any]:
        """Send a request and wait for response"""
        if not self.redis_client:
            await self.connect()
        
        # Generate unique request ID
        request_id = str(uuid.uuid4())
        request_data["request_id"] = request_id
        
        # Create future for response
        future = asyncio.Future()
        self.response_futures[request_id] = future
        
        try:
            # Publish request
            await self.redis_client.publish(channel, json.dumps(request_data))
            
            # Wait for response with timeout
            response = await asyncio.wait_for(future, timeout=timeout)
            return response
            
        except asyncio.TimeoutError:
            # Clean up future on timeout
            self.response_futures.pop(request_id, None)
            return None
        except Exception as e:
            # Clean up future on error
            self.response_futures.pop(request_id, None)
            raise e

# Global instance
redis_rr = RedisRequestResponse()
