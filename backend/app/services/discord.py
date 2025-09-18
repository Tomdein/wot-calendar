import requests
from dataclasses import dataclass
import json


@dataclass
class DiscordClient:
    webhook_url: str | None
    guild_id: str | None
    channel_id: str | None


    def enabled(self) -> bool:
        return bool(self.webhook_url and self.guild_id and self.channel_id)


    def post_event(self, event, content: str | None = None) -> str | None:
        """
        Posts a message to the Discord webhook and returns a jump URL.
        Requires webhook_url, guild_id, channel_id to be set.
        """
        if not self.enabled():
            return None


        if content is None:
            # date = event.day.strftime("%A (%-d.%-m.%Y)")
            date = f"{event.date.strftime('%A')} ({event.date.day}.{event.date.month}.{event.date.year})"
            time = event.time
            if "SH10" in event.type:
                event_type = "SH10"
            elif "SH8" in event.type:
                event_type = "SH8"
            elif "Ofenzívy" in event.type:
                event_type = "Ofenzívy"
            else:
                event_type = event.type

            content = (
f"""# <@&868469572339138590> {event_type}
## {date} sraz **nejpozději** {time}
### BOJOVÝ DŮSTOJNÍK: **{event.commander}**  + všichni, kdo budou k dispozici.
Dojdu 👍🏼  **x**  👎🏼  Nedojdu
**~~+                                                                                                                                                                            +~~**"""
            )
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
  "duration": 10,
  "allow_multiselect": false
}""")
        # Discord webhooks: use `?wait=true` to receive the created message JSON
        url = f"{self.webhook_url}?wait=true"
        resp = requests.post(url, json={"content": content, "poll": poll}, timeout=10)
        resp.raise_for_status()
        payload = resp.json()
        message_id = payload.get("id")
        if message_id:
            return f"https://discord.com/channels/{self.guild_id}/{self.channel_id}/{message_id}"
        
        return None
    