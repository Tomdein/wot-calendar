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

        async for message in pubsub.listen():
            print("Received message:", message)
            if message["type"] == "message":
                if message["channel"] == b"wgapi:query":
                    await self._handle_wgapi_query(message)

                if message["channel"] == b"scheduler:reserves":
                    await self._handle_schedule_reserve(message)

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
        if data.get("type") == "create_reserve":
            print("Received create_reserve request:", data)
            # Handle scheduling reserve activation
            try:
                wgapi_request = ReserveActivateRequest.model_validate_json(message)
            except ValueError as e:
                publisher.publish_wgapi_response(wgapi_request.endpoint, json.dumps({"error": str(e)}))

# # Function to be imported and called from main.py
# async def redis_listener():
#     """Wrapper function to call the RedisSubscriber's redis_listener method."""
#     subscriber = RedisSubscriber()
#     return await subscriber.redis_listener()
