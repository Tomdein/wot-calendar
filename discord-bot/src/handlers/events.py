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

    @bot.event
    async def on_poll_vote_add(user, answer):
        """Handle poll vote add events with user and answer objects."""
        print(f"User {user} voted for: {answer.text}")
        channel = bot.get_channel(answer.poll.channel_id)
        if channel:
            await channel.send(f"{user.mention} voted for: {answer.text}")

    @bot.event
    async def on_raw_poll_vote_add(payload):
        """Handle raw poll vote add events with payload object."""
        print(f"Raw poll vote payload received: {payload}")
        print(f"User ID: {payload.user_id}")
        print(f"Channel ID: {payload.channel_id}")
        print(f"Message ID: {payload.message_id}")
        print(f"Answer ID: {payload.answer_id}")

        # Get the channel and user for additional processing
        channel = bot.get_channel(payload.channel_id)

        try:
            # Use fetch_user instead of get_user to make API call if not in cache
            user = await bot.fetch_user(payload.user_id)
            print(f"Fetched channel: {channel}, user: {user}")

            if channel and user:
                # Try to fetch the message to get poll details
                message = await channel.fetch_message(payload.message_id)
                if message.poll:
                    # Find the answer they voted for
                    voted_answer = None
                    for answer in message.poll.answers:
                        if answer.id == payload.answer_id:
                            voted_answer = answer
                            break

                    if voted_answer:
                        await channel.send(f"{user.mention} voted for: **{voted_answer.text}**")
                    else:
                        await channel.send(f"{user.mention} voted on poll answer {payload.answer_id}")
                else:
                    await channel.send(f"{user.mention} voted on poll answer {payload.answer_id}")
            else:
                print(f"Could not get channel or user. Channel: {channel}, User: {user}")
        except Exception as e:
            print(f"Error fetching user, message, or poll data: {e}")
            if channel:
                await channel.send(f"Someone voted on poll answer {payload.answer_id}")

    @bot.event
    async def on_poll_vote_remove(user, answer):
        """Handle poll vote remove events with user and answer objects."""
        print(f"User {user} removed vote for: {answer.text}")
        channel = bot.get_channel(answer.poll.channel_id)
        if channel:
            await channel.send(f"{user.mention} removed vote for: {answer.text}")

    @bot.event
    async def on_raw_poll_vote_remove(payload):
        """Handle raw poll vote remove events with payload object."""
        print(f"Raw poll vote remove payload received: {payload}")
        print(f"User ID: {payload.user_id}")
        print(f"Channel ID: {payload.channel_id}")
        print(f"Message ID: {payload.message_id}")
        print(f"Answer ID: {payload.answer_id}")

        # Get the channel and user for additional processing
        channel = bot.get_channel(payload.channel_id)

        try:
            # Use fetch_user instead of get_user to make API call if not in cache
            user = await bot.fetch_user(payload.user_id)

            if channel and user:
                # Try to fetch the message to get poll details
                message = await channel.fetch_message(payload.message_id)
                if message.poll:
                    # Find the answer they removed vote from
                    voted_answer = None
                    for answer in message.poll.answers:
                        if answer.id == payload.answer_id:
                            voted_answer = answer
                            break

                    if voted_answer:
                        await channel.send(f"{user.mention} removed vote for: **{voted_answer.text}**")
                    else:
                        await channel.send(f"{user.mention} removed vote from poll answer {payload.answer_id}")
                else:
                    await channel.send(f"{user.mention} removed vote from poll answer {payload.answer_id}")
        except Exception as e:
            print(f"Error fetching user, message, or poll data: {e}")
            if channel:
                await channel.send(f"Someone removed vote from poll answer {payload.answer_id}")
