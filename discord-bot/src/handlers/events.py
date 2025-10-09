from discord.ext import commands
from database import db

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
        event = await db.get_event_by_message_id(payload.message_id)
        if event:
            # Remove the event tracking from the database
            await db.remove_event_by_message_id(payload.message_id)

    @bot.event
    async def on_raw_poll_vote_add(payload):
        """Handle raw poll vote add events with payload object."""

        # Get the channel and user for additional processing
        channel = bot.get_channel(payload.channel_id)

        # Use fetch_user instead of get_user to make API call if not in cache
        user = await bot.fetch_user(payload.user_id)
        print(f"Fetched channel: {channel}, user: {user}")

        if channel is None or user is None:
            print(f"Could not get channel or user. Channel: {channel}, User: {user}")
            return

        # Try to fetch the message to get poll details
        message = await channel.fetch_message(payload.message_id)
        if message.poll:
            # Find the answer they voted for
            voted_answer = None
            for answer in message.poll.answers:
                if answer.id == payload.answer_id:
                    voted_answer = answer
                    break

            answer_text = voted_answer.text if voted_answer else None

            # Check if this message is tracked in our database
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
                    vote_action='add',
                    answer_text=answer_text
                )
                print(f"Stored vote for WoT event {wot_event_id}")

    @bot.event
    async def on_raw_poll_vote_remove(payload):
        """Handle raw poll vote remove events with payload object."""
        # Get the channel and user for additional processing
        channel = bot.get_channel(payload.channel_id)

        # Use fetch_user instead of get_user to make API call if not in cache
        user = await bot.fetch_user(payload.user_id)

        if channel is None or user is None:
            await channel.send(f"{user.mention} removed vote from poll answer {payload.answer_id}")

        # Try to fetch the message to get poll details
        message = await channel.fetch_message(payload.message_id)
        if message.poll:
            # Find the answer they removed vote from
            voted_answer = None
            for answer in message.poll.answers:
                if answer.id == payload.answer_id:
                    voted_answer = answer
                    break

            answer_text = voted_answer.text if voted_answer else None

            # Check if this message is tracked in our database
            event = await db.get_event_by_message_id(payload.message_id)
            if event:
                wot_event_id = event['wot_event_id']

                # Store the vote removal in database
                await db.add_poll_vote(
                    wot_event_id=wot_event_id,
                    discord_message_id=payload.message_id,
                    poll_answer_id=payload.answer_id,
                    user_id=payload.user_id,
                    username=user.display_name,
                    vote_action='remove',
                    answer_text=answer_text
                )
                print(f"Stored vote removal for WoT event {wot_event_id}")
