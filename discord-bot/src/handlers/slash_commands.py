from datetime import date, timedelta

import discord
from discord.ext import commands

from wot_calendar_config.discord_bot import settings_discord_bot
from database.database import get_db

guild_id = settings_discord_bot.discord_guild_id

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
            duration=timedelta(hours=1),
            multiple=False)
        poll.add_answer(text="Yes")
        poll.add_answer(text="No")

        await interaction.response.send_message(f"You said: {message}", poll=poll)

    # @bot.tree.command(name="add_event", guild=discord.Object(id=guild_id))
    # async def track_event(interaction: discord.Interaction, wot_event_id: int, message_id: int = None):
    #     """Track a WoT event with a Discord message."""
    #     channel_id = str(interaction.channel_id)
    #     guild_id = str(interaction.guild_id) if interaction.guild_id else None

    #     success = await db.add_event(
    #         wot_event_id=wot_event_id,
    #         channel_id=channel_id,
    #         guild_id=guild_id,
    #         discord_message_id=message_id
    #     )

    #     if success:
    #         await interaction.response.send_message(
    #             f"✅ Tracking WoT event `{wot_event_id}` in this channel"
    #             + (f" with message ID `{message_id}`" if message_id else "")
    #         )
    #     else:
    #         await interaction.response.send_message(
    #             f"❌ Failed to track event `{wot_event_id}`", ephemeral=True
    #         )

    @bot.tree.command(name="list_events", guild=discord.Object(id=guild_id))
    async def list_events(interaction: discord.Interaction, from_date: str = None, to_date: str = None):
        """List all tracked WoT events."""
        await interaction.response.defer()

        try:
            from datetime import date
            from_date = date.fromisoformat(from_date) if from_date else None
            to_date = date.fromisoformat(to_date) if to_date else None
        except ValueError:
            from_date = None
            to_date = None
        finally:
            print(f"Parsed from_date: {from_date}, to_date: {to_date}")
            async with get_db() as db:
                events = await db.get_events(since=from_date, to=to_date)

        if not events:
            await interaction.followup.send(ephemeral=True, content="No events found.")
            return

        # Create embed with event list
        embed = discord.Embed(
            title="Tracked WoT Events",
            color=discord.Color.orange()
        )

        for event in events:
            embed.add_field(
                name=f"Event ID: {event['wot_event_id']}",
                value=f"{event['date'].strftime('%Y-%m-%d')} {event['time']}\n"
                      f"Velitel: {event['commander']}\n"
                      f"Typ: {event['type']}",
                inline=True
            )

        await interaction.followup.send(ephemeral=True, embed=embed)

    @bot.tree.command(name="poll_votes", guild=discord.Object(id=guild_id))
    async def poll_votes(interaction: discord.Interaction, wot_event_id: int):
        """Show poll vote summary for a WoT event."""
        await interaction.response.defer()

        # Get vote summary
        async with get_db() as db:
            summary = await db.get_current_votes_summary(wot_event_id)

        if not summary['answers']:
            await interaction.followup.send(ephemeral=True, content=f"No votes found for event `{wot_event_id}`")
            return

        # Create embed with vote results
        embed = discord.Embed(
            title=f"Poll Results for {wot_event_id}",
            color=discord.Color.blue()
        )

        embed.add_field(
            name="Total Voters",
            value=str(summary['total_voters']),
            inline=True
        )

        for i, answer in enumerate(summary['answers'], 1):
            embed.add_field(
                name=f"#{i}: {answer['answer_text'] or 'Unknown'}",
                value=f"{answer['vote_count']} votes",
                inline=True
            )

        await interaction.followup.send(ephemeral=True, embed=embed)

    @bot.tree.command(name="vote_history", guild=discord.Object(id=guild_id))
    async def vote_history(interaction: discord.Interaction, wot_event_id: int, limit: int = 10):
        """Show recent vote history for a WoT event."""
        await interaction.response.defer()

        async with get_db() as db:
            votes = await db.get_poll_votes_for_event(wot_event_id)

        if not votes:
            await interaction.followup.send(ephemeral=True, content=f"No vote history found for event `{wot_event_id}`")
            return

        # Create embed with recent votes
        embed = discord.Embed(
            title=f"Vote History for {wot_event_id}",
            color=discord.Color.green()
        )

        recent_votes = votes[:limit]
        for vote in recent_votes:
            action_emoji = "✅" if vote['vote_action'] == 'add' else "❌"
            embed.add_field(
                name=f"{action_emoji} {vote['username']}",
                value=f"{vote['answer_text'] or 'Unknown answer'}\n{vote['voted_at'][:19]}",
                inline=True
            )

        if len(votes) > limit:
            embed.set_footer(text=f"Showing {limit} of {len(votes)} total votes")

        await interaction.followup.send(ephemeral=True, embed=embed)
