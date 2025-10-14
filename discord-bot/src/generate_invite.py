import discord

from config import settings

perm = discord.permissions.Permissions(
    create_events=True,
    manage_events=True,
    send_messages=True,
    manage_messages=True,
    read_message_history=True,
    read_messages=True,
    create_polls=True,
    send_polls=True,
    )

def print_oauth_url():
    print("Permissions integer:", perm.value)
    print("Invite URL:")
    print(discord.utils.oauth_url(client_id=settings.discord_app_id, permissions=perm, scopes=("bot", "applications.commands")))
