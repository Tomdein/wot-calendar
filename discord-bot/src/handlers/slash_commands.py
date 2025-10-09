import os
import datetime

import discord
from discord.ext import commands

from dotenv import load_dotenv
load_dotenv()

guild_id = int(os.getenv("DISCORD_GUILD_ID"))

def register(bot: commands.Bot):
    """Register bot commands here."""

    @bot.tree.command(name="pingos", guild=discord.Object(id=guild_id))
    async def ping(interaction: discord.Interaction):
        """Sends the text into the current channel."""
        await interaction.response.send_message("Pongos!")

    @bot.tree.command(name="echo", guild=discord.Object(id=guild_id))
    async def echo(interaction: discord.Interaction, *, message: str):
        poll = discord.Poll(
            question="Did you?",
            duration=datetime.timedelta(hours=1),
            multiple=False)
        poll.add_answer(text="Yes")
        poll.add_answer(text="No")

        await interaction.response.send_message(f"You said: {message}", poll=poll)
