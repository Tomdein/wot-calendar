from discord.ext import commands
from discord_pubsub import discord_pubsub
from database.database import get_db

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

    @bot.event
    async def on_raw_message_delete(payload):
        """Handle raw message delete events with payload object."""
        # Check if the deleted message is tracked in our database
        async with get_db() as db:
            event = await db.get_event_by_message_id(payload.message_id)
            if event:
                # Remove the event tracking from the database
                await db.remove_event_by_message_id(payload.message_id)

    async def handle_raw_poll_vote(payload, action: str):
        """Handle raw poll vote add/remove events with payload object."""
        # Get the channel and user for additional processing
        channel = bot.get_channel(payload.channel_id)

        # Use fetch_user instead of get_user to make API call if not in cache
        user = await bot.fetch_user(payload.user_id)

        if channel is None or user is None:
            raise ValueError(f"Channel or user not found (channel_id={payload.channel_id}, user_id={payload.user_id})")

        # Try to fetch the message to get poll details
        message = await channel.fetch_message(payload.message_id)
        if message.poll:
            # Find the answer they voted for/removed vote from
            voted_answer = None
            for answer in message.poll.answers:
                if answer.id == payload.answer_id:
                    voted_answer = answer
                    break

            answer_text = voted_answer.text if voted_answer else None

            # Check if this message is tracked in our database
            async with get_db() as db:
                event = await db.get_event_by_message_id(payload.message_id)
                if event:
                    wot_event_id = event['wot_event_id']

                    # Store the vote in database
                    await db.add_poll_vote(
                        wot_event_id=wot_event_id,
                        discord_message_id=payload.message_id,
                        poll_answer_id=payload.answer_id,
                        user_id=payload.user_id,
                        username=user.display_name,
                        vote_action=action,
                        answer_text=answer_text
                    )
                    print(f"Stored vote {action} for WoT event {wot_event_id}")

                    # try:
                    #     async with db.SessionLocal() as session:
                    #         select()
                    votes = await db.get_poll_votes_for_event_grouped(wot_event_id)
                    await discord_pubsub.publish_event_update({"votes": votes})

    @bot.event
    async def on_raw_poll_vote_add(payload):
        """Handle raw poll vote add events with payload object."""
        await handle_raw_poll_vote(payload, action='add')

    @bot.event
    async def on_raw_poll_vote_remove(payload):
        """Handle raw poll vote remove events with payload object."""
        await handle_raw_poll_vote(payload, action='remove')
