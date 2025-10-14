import discord
from discord.ext import commands

from config import settings

guild_id = settings.discord_guild_id

def register(bot: commands.Bot):
    """Register bot commands here."""


    @bot.command(name="pingos", guild=discord.Object(id=guild_id))
    async def ping(ctx):
        await ctx.send("Pongos!")

    @bot.command(name="echo")
    async def echo(ctx, *, message: str):
        await ctx.send(f"You said: {message}")
