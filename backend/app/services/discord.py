import requests
from dataclasses import dataclass
from math import ceil
from datetime import time, datetime, timedelta
import json


@dataclass
class DiscordClient:
    webhook_url: str | None
    guild_id: str | None
    channel_id: str | None


    def enabled(self) -> bool:
        return bool(self.webhook_url and self.guild_id and self.channel_id)


    def post_event(self, event, content: str) -> str | None:
        """
        Posts a message to the Discord webhook and returns a jump URL.
        Requires webhook_url, guild_id, channel_id to be set.
        """
        if not self.enabled():
            return None


        if content is None:
            raise ValueError("Content must be provided")

        poll = json.loads(
r"""{
  "question": {
    "text": "Testovaci poll"
  },
  "answers": [
    {
      "poll_media": {
        "text": "Dojdu",
        "emoji": {"id": null, "name": "👍"}
      }
    },
    {
      "poll_media": {
        "text": "Nedojdu",
        "emoji": {"id": null, "name": "👎"}
      }
    },
    {
      "poll_media": {
        "text": "IDK",
        "emoji": {"id": null, "name": "🤷"}
      }
    }
  ],
  "allow_multiselect": false
}""")
        event_datetime = datetime.combine(event.date, time(hour=int(event.time.split(":")[0]), minute=int(event.time.split(":")[1])))
        poll_duration = (ceil((event_datetime - datetime.today()) / timedelta(hours=1)))
        poll["duration"] = poll_duration # int, in hours

        # Discord webhooks: use `?wait=true` to receive the created message JSON
        url = f"{self.webhook_url}?wait=true"
        resp = requests.post(url, json={"content": content, "poll": poll}, timeout=10)
        resp.raise_for_status()
        payload = resp.json()
        message_id = payload.get("id")
        if message_id:
            return f"https://discord.com/channels/{self.guild_id}/{self.channel_id}/{message_id}"
        
        return None
    