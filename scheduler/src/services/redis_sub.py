import os
import aiohttp
import redis.asyncio as redis
import json

from dotenv import load_dotenv
load_dotenv()

from .redis_pub import publisher
from schemas import WGAPIRequest, ReserveActivateRequest

REDIS_URL = os.getenv("REDIS_URL")
WOT_API_APP_ID = os.getenv("WOT_API_APP_ID")
WOT_API_ACCESS_TOKEN = os.getenv("WOT_API_ACCESS_TOKEN")
WOT_API_URL_BASE = "https://api.worldoftanks.com/wot/"
WOT_API_STRONGHOLD_URL = WOT_API_URL_BASE + "stronghold/claninfo/"
WOT_API_RESERVES_URL = WOT_API_URL_BASE + "stronghold/clanreserves/"
WOT_API_ACTIVATE_RESERVE_URL = WOT_API_URL_BASE + "stronghold/activateclanreserve/"

class RedisSubscriber:
    async def redis_listener(self):
        """Listen for Redis pubsub messages and forward to a channel."""
        redis_client = redis.Redis.from_url(REDIS_URL)
        pubsub = redis_client.pubsub()
        await pubsub.subscribe("wgapi:query")
        await pubsub.subscribe("scheduler:reserves")
        await pubsub.subscribe("scheduler:admin")

        async for message in pubsub.listen():
            print("Received message:", message)
            if message["type"] == "message":
                if message["channel"] == b"wgapi:query":
                    await self._handle_wgapi_query(message)

                if message["channel"] == b"scheduler:reserves":
                    await self._handle_schedule_reserve(message)
                
                if message["channel"] == b"scheduler:admin":
                    await self._handle_admin_request(message)

    async def _handle_wgapi_query(self, message):
        data = json.loads(message["data"].decode('utf-8'))
        if data.get("type") == "query":
            try:
                wgapi_request = WGAPIRequest.model_validate_json(message)
            except ValueError as e:
                publisher.publish_wgapi_response(wgapi_request.endpoint, json.dumps({"error": str(e)}))
                return
            
            print("Received wgapi query for endpoint:", wgapi_request.endpoint)

            endpoint_url = None
            additional_params = {}
            if wgapi_request.endpoint == "stronghold":
                endpoint_url = WOT_API_STRONGHOLD_URL
            elif wgapi_request.endpoint == "clanreserves":
                endpoint_url = WOT_API_RESERVES_URL
            # elif wgapi_request.endpoint == "activateclanreserve":
                # endpoint_url = WOT_API_ACTIVATE_RESERVE_URL
                # try:
                #     request_data = ReserveActivateRequest.model_validate_json(message)
                # except ValueError as e:
                #     publisher.publish_wgapi_response(wgapi_request.endpoint, json.dumps({"error": str(e)}))
                #     return

                # additional_params = {"reserve_level": request_data.reserve_level,
                #                       "reserve_type": request_data.reserve_type}

            # async def fetch_data():
            #     async with aiohttp.ClientSession() as session:
            #         async with session.get(endpoint_url, params={"application_id": WOT_API_APP_ID, "access_token": WOT_API_ACCESS_TOKEN}, **additional_params) as response:
            #             return await response.text()
            #
            # asyncio.create_task(self._fetch_and_publish(wgapi_request.endpoint, fetch_data))

            async with aiohttp.ClientSession() as session:
                async with session.get(endpoint_url, params={"application_id": WOT_API_APP_ID, "access_token": WOT_API_ACCESS_TOKEN}, **additional_params) as response:
                    data = await response.text()
                    print("Fetched data:", data)
                    publisher.publish_wgapi_response(wgapi_request.endpoint, data)

    async def _handle_schedule_reserve(self, message):
        data = json.loads(message["data"].decode('utf-8'))
        print("Handling schedule reserve with data:", data)

        if data.get("type") == "get_schedules":
            from database import get_reserves_schedules
            from database.instance import get_db

            schedules = get_reserves_schedules(get_db(), reserves_name=message.get("reserves"))
            print("Fetched schedules:", schedules)

        if data.get("type") == "create_reserve":
            print("Received create_reserve request:", data)
            # Handle scheduling reserve activation
            try:
                # This needs to be fixed - the message format is wrong for ReserveActivateRequest
                message_data = message["data"].decode('utf-8')
                wgapi_request = ReserveActivateRequest.model_validate_json(message_data)
            except ValueError as e:
                print(f"Error parsing reserve activate request: {e}")
                # Skip publishing response if we can't parse the request
                return

    async def _handle_admin_request(self, message):
        """Handle admin requests like schedule reloading"""
        data = json.loads(message["data"].decode('utf-8'))
        print("Handling admin request with data:", data)

        if data.get("type") == "get_default_schedules":
            from database.instance import SessionLocal
            from database import get_default_reserve_schedules_json
            
            db = SessionLocal()
            try:
                schedule_data = get_default_reserve_schedules_json()
                await publisher.publish_message(f"Default schedules: {json.dumps(schedule_data)}")
            except Exception as e:
                await publisher.publish_message(f"Error fetching default schedules: {e}")
            finally:
                db.close()
        
        if data.get("type") == "reload_schedules":
            from database.instance import SessionLocal
            from database import handle_reload_schedules_request
            
            force = data.get("force", False)
            
            db = SessionLocal()
            try:
                result = handle_reload_schedules_request(db, force=force)
                print(f"Schedule reload result: {result}")
                # Optionally publish result back via Redis
                await publisher.publish_admin_response(json.dumps(result))
            except Exception as e:
                error_result = {"status": "error", "message": f"Failed to reload schedules: {e}"}
                print(f"Schedule reload error: {error_result}")
                await publisher.publish_admin_response(json.dumps(error_result))
            finally:
                db.close()

# # Function to be imported and called from main.py
# async def redis_listener():
#     """Wrapper function to call the RedisSubscriber's redis_listener method."""
#     subscriber = RedisSubscriber()
#     return await subscriber.redis_listener()
