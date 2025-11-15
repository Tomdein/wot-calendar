import discord

from wot_calendar_config.discord_bot import settings_discord_bot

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
    print(discord.utils.oauth_url(client_id=settings_discord_bot.discord_app_id, permissions=perm, scopes=("bot", "applications.commands")))
