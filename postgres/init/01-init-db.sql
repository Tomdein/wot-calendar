-- Create single database for the WoT Calendar application
CREATE DATABASE wot_calendar;

-- Create application user
CREATE USER wot_calendar_user WITH PASSWORD 'wot_calendar_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE wot_calendar TO wot_calendar_user;

-- Connect to the application database and set up schema
\c wot_calendar;
GRANT ALL ON SCHEMA public TO wot_calendar_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO wot_calendar_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO wot_calendar_user;
