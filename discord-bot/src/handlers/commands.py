import os
import discord
from discord.ext import commands

from dotenv import load_dotenv
load_dotenv()

guild_id = int(os.getenv("DISCORD_GUILD_ID"))

def register(bot: commands.Bot):
    """Register bot commands here."""


    @bot.command(name="pingos", guild=discord.Object(id=guild_id))
    async def ping(ctx):
        await ctx.send("Pongos!")

    @bot.command(name="echo")
    async def echo(ctx, *, message: str):
        await ctx.send(f"You said: {message}")
