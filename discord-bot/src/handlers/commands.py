import discord
from discord.ext import commands

def register(bot: commands.Bot):
    """Register bot commands here."""


    @bot.command(name="pingos", guild=discord.Object(id=1415483771557380158))
    async def ping(ctx):
        await ctx.send("Pongos!")

    @bot.command(name="echo")
    async def echo(ctx, *, message: str):
        await ctx.send(f"You said: {message}")
