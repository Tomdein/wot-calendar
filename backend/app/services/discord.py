import requests
from dataclasses import dataclass


@dataclass
class DiscordClient:
    webhook_url: str | None
    guild_id: str | None
    channel_id: str | None


    def enabled(self) -> bool:
        return bool(self.webhook_url and self.guild_id and self.channel_id)


    def post_event(self, event) -> str | None:
        """
        Posts a message to the Discord webhook and returns a jump URL.
        Requires webhook_url, guild_id, channel_id to be set.
        """
        if not self.enabled():
            return None


        content = (
            f"📅 **New Event**\n"
            f"**Type:** {event.type}\n"
            f"**When:** {event.day} at {event.time}\n"
            f"**By:** {event.created_by}"
        )
        # Discord webhooks: use `?wait=true` to receive the created message JSON
        url = f"{self.webhook_url}?wait=true"
        resp = requests.post(url, json={"content": content}, timeout=10)
        resp.raise_for_status()
        payload = resp.json()
        message_id = payload.get("id")
        if message_id:
            return f"https://discord.com/channels/{self.guild_id}/{self.channel_id}/{message_id}"
        
        return None
    