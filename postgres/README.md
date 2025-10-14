# PostgreSQL Configuration

This directory contains the PostgreSQL setup for the WoT Calendar project.

## Structure
- `init/` - Database initialization scripts
- `data/` - PostgreSQL data directory (mounted as volume)

## Database
- `wot_calendar` - Consolidated database for both backend and discord bot

## User
- `wot_calendar_user` - Application user with full privileges on wot_calendar database

## Tables
The consolidated database contains the following tables:
- `users` - User management (backend)
- `events` - WoT calendar events (backend)
- `event` - Discord event tracking (discord-bot)
- `poll_vote_history` - Poll vote audit trail (discord-bot)

## Environment Variables
The following environment variables are used:
- `POSTGRES_DB=postgres` - Default database
- `POSTGRES_USER=postgres` - Default superuser
- `POSTGRES_PASSWORD=postgres` - Default superuser password

## Connection Details
Both the backend and discord-bot services connect to the same consolidated database:
- **Database URL**: `postgresql+asyncpg://wot_calendar_user:wot_calendar_password@localhost:5432/wot_calendar`
- **Host**: localhost
- **Port**: 5432
- **Database**: wot_calendar
- **Username**: wot_calendar_user
- **Password**: wot_calendar_password

## Development
The PostgreSQL service is configured to run on port 5432 and is accessible from the host machine.

Use PGAdmin in docker to access the postgreSQL.
