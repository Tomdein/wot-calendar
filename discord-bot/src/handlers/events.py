from discord.ext import commands

def register(bot: commands.Bot):
    """Register event listeners here."""

    @bot.event
    async def on_message(message):
        # Ignore bot messages
        if message.author.bot:
            return

        if message.content.lower() == "hello":
            await message.channel.send(f"Hello {message.author.mention}! 👋")

        # Important: let commands still work
        await bot.process_commands(message)
