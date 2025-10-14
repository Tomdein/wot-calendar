from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import func, select, and_, desc
from datetime import datetime, date, timedelta
from typing import Optional, List, Dict, Any
import logging

from database.models import Event, PollVoteHistory

logger = logging.getLogger(__name__)

async def add_event(
    db: AsyncSession,
    wot_event_id: int,
    channel_id: int,
    date: Optional[date] = None,
    time: Optional[str] = None,
    type: Optional[str] = None,
    commander: Optional[str] = None,
    guild_id: Optional[int] = None,
    discord_message_id: Optional[int] = None,
    discord_event_id: Optional[int] = None
) -> bool:
    """Add or update event record."""
    try:
        # Check if event already exists
        stmt = select(Event).where(Event.id == wot_event_id)
        result = await db.execute(stmt)
        existing_event = result.scalar_one_or_none()

        if existing_event:
            # Update existing record
            existing_event.discord_message_id = discord_message_id or existing_event.discord_message_id
            existing_event.discord_event_id = discord_event_id or existing_event.discord_event_id
            existing_event.channel_id = channel_id
            existing_event.date = date or existing_event.date
            existing_event.time = time or existing_event.time
            existing_event.type = type or existing_event.type
            existing_event.commander = commander or existing_event.commander
            existing_event.guild_id = guild_id or existing_event.guild_id
            existing_event.last_modified_at = datetime.utcnow()
        else:
            # Create new record
            new_event = Event(
                id=wot_event_id,
                date=date,
                time=time,
                type=type,
                commander=commander,
                discord_message_id=discord_message_id,
                discord_event_id=discord_event_id,
                channel_id=channel_id,
                guild_id=guild_id,
                created_by="discord_bot",  # Required field
                last_modified_by="discord_bot"
            )
            db.add(new_event)

        await db.commit()
        return True
    except Exception as e:
        logger.error(f"Error adding event: {e}")
        await db.rollback()
        return False

async def update_event(
    db: AsyncSession,
    wot_event_id: int,
    discord_message_id: Optional[int] = None,
    discord_event_id: Optional[int] = None
) -> bool:
    """Update existing event record."""
    try:
        stmt = select(Event).where(Event.id == wot_event_id)
        result = await db.execute(stmt)
        event = result.scalar_one_or_none()

        if event:
            if discord_message_id is not None:
                event.discord_message_id = discord_message_id
            if discord_event_id is not None:
                event.discord_event_id = discord_event_id
            event.last_modified_at = datetime.utcnow()
            event.last_modified_by = "discord_bot"

            await db.commit()
            return True
        return False
    except Exception as e:
        logger.error(f"Error updating event: {e}")
        await db.rollback()
        return False

async def get_events(db: AsyncSession, since: Optional[datetime] = None, to: Optional[datetime] = None) -> List[Dict[str, Any]]:
    """Get all event records, optionally filtered by date range."""
    if since is None:
        since = date.today() - timedelta(days=7)
    if to is None:
        to = date.today() + timedelta(days=7)

    print(f"Getting events from {since} to {to}")

    try:
        stmt = select(Event)
        if since:
            stmt = stmt.where(Event.date >= since)
        if to:
            stmt = stmt.where(Event.date <= to)

        result = await db.execute(stmt)
        events = result.scalars().all()

        return [{
            'id': event.id,
            'wot_event_id': event.id,  # Using id as wot_event_id
            'date': event.date,
            'time': event.time,
            'type': event.type,
            'commander': event.commander,
            'discord_message_id': event.discord_message_id,
            'discord_event_id': event.discord_event_id,
            'channel_id': event.channel_id,
            'guild_id': event.guild_id,
            'created_at': event.created_at,
            'updated_at': event.last_modified_at
        } for event in events]
    except Exception as e:
        logger.error(f"Error getting events: {e}")
        return []

async def get_event_by_wot_id(db: AsyncSession, wot_event_id: int) -> Optional[Dict[str, Any]]:
    """Get event record by WoT event ID."""
    try:
        stmt = select(Event).where(Event.id == wot_event_id)
        result = await db.execute(stmt)
        event = result.scalar_one_or_none()

        if event:
            return {
                'id': event.id,
                'wot_event_id': event.id,  # Using id as wot_event_id
                'date': event.date,
                'time': event.time,
                'type': event.type,
                'commander': event.commander,
                'discord_message_id': event.discord_message_id,
                'discord_event_id': event.discord_event_id,
                'channel_id': event.channel_id,
                'guild_id': event.guild_id,
                'created_at': event.created_at,
                'updated_at': event.last_modified_at
            }
        return None
    except Exception as e:
        logger.error(f"Error getting event by WoT ID: {e}")
        return None

async def get_event_by_message_id(db: AsyncSession, discord_message_id: int) -> Optional[Dict[str, Any]]:
    """Get event record by Discord message ID."""
    try:
        stmt = select(Event).where(Event.discord_message_id == discord_message_id)
        result = await db.execute(stmt)
        event = result.scalar_one_or_none()

        if event:
            return {
                'id': event.id,
                'wot_event_id': event.id,  # Using id as wot_event_id
                'date': event.date,
                'time': event.time,
                'type': event.type,
                'commander': event.commander,
                'discord_message_id': event.discord_message_id,
                'discord_event_id': event.discord_event_id,
                'channel_id': event.channel_id,
                'guild_id': event.guild_id,
                'created_at': event.created_at,
                'updated_at': event.last_modified_at
            }
        return None
    except Exception as e:
        logger.error(f"Error getting event by message ID: {e}")
        return None

async def add_poll_vote(
    db: AsyncSession,
    wot_event_id: int,
    discord_message_id: int,
    poll_answer_id: int,
    user_id: int,
    username: str,
    vote_action: str,
    answer_text: Optional[str] = None
) -> bool:
    """Add a poll vote record."""
    try:
        new_vote = PollVoteHistory(
            wot_event_id=wot_event_id,
            discord_message_id=discord_message_id,
            poll_answer_id=poll_answer_id,
            user_id=user_id,
            username=username,
            vote_action=vote_action,
            answer_text=answer_text
        )
        db.add(new_vote)
        await db.commit()
        return True
    except Exception as e:
        logger.error(f"Error adding poll vote: {e}")
        await db.rollback()
        return False

async def get_poll_votes_for_event(db: AsyncSession, wot_event_id: int) -> List[Dict[str, Any]]:
    """Get all poll votes for a specific WoT event."""
    try:
        stmt = select(PollVoteHistory).where(
            PollVoteHistory.wot_event_id == wot_event_id
        ).order_by(desc(PollVoteHistory.voted_at))

        result = await db.execute(stmt)
        votes = result.scalars().all()

        return [{
            'id': vote.id,
            'wot_event_id': vote.wot_event_id,
            'discord_message_id': vote.discord_message_id,
            'poll_answer_id': vote.poll_answer_id,
            'user_id': vote.user_id,
            'username': vote.username,
            'vote_action': vote.vote_action,
            'voted_at': vote.voted_at.isoformat() if vote.voted_at else None,
            'answer_text': vote.answer_text,
            # 'answer_emoji': vote.answer_emoji
        } for vote in votes]
    except Exception as e:
        logger.error(f"Error getting poll votes for event: {e}")
        return []

async def get_poll_votes_for_event_grouped(db: AsyncSession, wot_event_id: int) -> List[Dict[str, Any]]:
    """Get all poll votes for a specific WoT event, grouped by poll answer."""
    try:
        all_answers_subq = (
            select(
                PollVoteHistory.poll_answer_id,
                PollVoteHistory.answer_text
            )
            .where(PollVoteHistory.wot_event_id == wot_event_id)
            .distinct()
            .subquery()
        )

        # Step 1: Subquery – add window function to rank votes per user
        latest_vote_subq = (
            select(
                PollVoteHistory.id,
                PollVoteHistory.user_id,
                PollVoteHistory.username,
                PollVoteHistory.poll_answer_id,
                PollVoteHistory.answer_text,
                # PollVoteHistory.answer_emoji,
                PollVoteHistory.wot_event_id,
                PollVoteHistory.voted_at,
                PollVoteHistory.vote_action,
                func.row_number()
                    .over(partition_by=PollVoteHistory.user_id, order_by=PollVoteHistory.voted_at.desc())
                    .label("row_number")
            )
            .where(PollVoteHistory.wot_event_id == wot_event_id)
            .subquery()
        )

        # Step 2: Filter only newest vote per user and it must be a "add" not "remove" vote
        latest_only = (
            select(latest_vote_subq)
            .where(latest_vote_subq.c.row_number == 1, latest_vote_subq.c.vote_action == "add")
            .subquery()
        )

        # Step 3: Aggregate results
        aggregated_votes = (
            select(
                latest_only.c.poll_answer_id,
                latest_only.c.answer_text,
                # latest_only.c.answer_emoji,
                func.count(latest_only.c.user_id).label("vote_count"),
                func.group_concat(latest_only.c.username, ',').label("usernames"),
                func.group_concat(latest_only.c.user_id, ',').label("user_ids"),
            )
            .group_by(latest_only.c.poll_answer_id, latest_only.c.answer_text)
            .order_by(desc("vote_count"))
        )

        stmt = (
            select(
                all_answers_subq.c.poll_answer_id,
                all_answers_subq.c.answer_text,
                # all_answers_subq.c.answer_emoji,
                func.coalesce(aggregated_votes.c.vote_count, 0).label("vote_count"),
                aggregated_votes.c.usernames,
                aggregated_votes.c.user_ids
            )
            .select_from(
                all_answers_subq.outerjoin(
                    aggregated_votes,
                    aggregated_votes.c.poll_answer_id == all_answers_subq.c.poll_answer_id
                )
            )
            .order_by(desc("vote_count"))
        )

        result = await db.execute(stmt)
        grouped_votes = result.all()
        return [row._asdict() for row in grouped_votes]

    except Exception as e:
        logger.error(f"Error getting grouped poll votes for event: {e}")
        return []

async def get_poll_votes_for_message(db: AsyncSession, discord_message_id: int) -> List[Dict[str, Any]]:
    """Get all poll votes for a specific Discord message."""
    try:
        stmt = select(PollVoteHistory).where(
            PollVoteHistory.discord_message_id == discord_message_id
        ).order_by(desc(PollVoteHistory.voted_at))

        result = await db.execute(stmt)
        votes = result.scalars().all()

        return [{
            'id': vote.id,
            'wot_event_id': vote.wot_event_id,
            'discord_message_id': vote.discord_message_id,
            'poll_answer_id': vote.poll_answer_id,
            'user_id': vote.user_id,
            'username': vote.username,
            'vote_action': vote.vote_action,
            'voted_at': vote.voted_at.isoformat() if vote.voted_at else None,
            'answer_text': vote.answer_text
        } for vote in votes]
    except Exception as e:
        logger.error(f"Error getting poll votes for message: {e}")
        return []

async def get_user_votes_for_event(db: AsyncSession, wot_event_id: int, user_id: int) -> List[Dict[str, Any]]:
    """Get all votes by a specific user for a specific event."""
    try:
        stmt = select(PollVoteHistory).where(
            and_(
                PollVoteHistory.wot_event_id == wot_event_id,
                PollVoteHistory.user_id == user_id
            )
        ).order_by(desc(PollVoteHistory.voted_at))

        result = await db.execute(stmt)
        votes = result.scalars().all()

        return [{
            'id': vote.id,
            'wot_event_id': vote.wot_event_id,
            'discord_message_id': vote.discord_message_id,
            'poll_answer_id': vote.poll_answer_id,
            'user_id': vote.user_id,
            'username': vote.username,
            'vote_action': vote.vote_action,
            'voted_at': vote.voted_at.isoformat() if vote.voted_at else None,
            'answer_text': vote.answer_text
        } for vote in votes]
    except Exception as e:
        logger.error(f"Error getting user votes for event: {e}")
        return []

async def get_current_votes_summary(db: AsyncSession, wot_event_id: int) -> Dict[str, Any]:
    """Get current vote summary for an event (after processing adds/removes)."""
    try:
        # Get all votes for the event
        all_votes = await get_poll_votes_for_event(db, wot_event_id)

        # Process votes to get current state
        user_votes = {}  # user_id -> {answer_id: action}

        # Process votes in reverse chronological order (oldest first)
        for vote in reversed(all_votes):
            user_id = vote['user_id']
            answer_id = vote['poll_answer_id']
            action = vote['vote_action']

            if user_id not in user_votes:
                user_votes[user_id] = {}

            user_votes[user_id][answer_id] = {
                'action': action,
                'answer_text': vote['answer_text'],
                'username': vote['username']
            }

        # Count current votes
        answer_counts = {}
        total_voters = set()

        for user_id, user_answers in user_votes.items():
            for answer_id, vote_info in user_answers.items():
                if vote_info['action'] == 'add':
                    if answer_id not in answer_counts:
                        answer_counts[answer_id] = {
                            'answer_text': vote_info['answer_text'],
                            'vote_count': 0,
                            'user_ids': []
                        }
                    answer_counts[answer_id]['vote_count'] += 1
                    answer_counts[answer_id]['user_ids'].append(user_id)
                    total_voters.add(user_id)

        # Sort by vote count
        sorted_answers = sorted(
            answer_counts.items(),
            key=lambda x: x[1]['vote_count'],
            reverse=True
        )

        return {
            'wot_event_id': wot_event_id,
            'answers': [{
                'poll_answer_id': answer_id,
                'answer_text': info['answer_text'],
                'vote_count': info['vote_count'],
                'user_ids': ','.join(map(str, info['user_ids']))
            } for answer_id, info in sorted_answers],
            'total_voters': len(total_voters)
        }
    except Exception as e:
        logger.error(f"Error getting current votes summary: {e}")
        return {'wot_event_id': wot_event_id, 'answers': [], 'total_voters': 0}

async def remove_event_by_message_id(db: AsyncSession, discord_message_id: int) -> bool:
    """Remove event record by Discord message ID."""
    try:
        stmt = select(Event).where(Event.discord_message_id == discord_message_id)
        result = await db.execute(stmt)
        event = result.scalar_one_or_none()

        if event:
            # Delete poll votes first (to avoid foreign key constraint issues)
            selected_votes_stmt = select(PollVoteHistory).where(PollVoteHistory.discord_message_id == discord_message_id)
            votes_result = await db.execute(selected_votes_stmt)
            selected_votes = votes_result.scalars().all()
            for vote in selected_votes:
                await db.delete(vote)

            # Then delete the event
            await db.delete(event)

            # Commit all deletions at once
            await db.commit()
            return True
        return False
    except Exception as e:
        logger.error(f"Error removing event by message ID: {e}")
        await db.rollback()
        return False
