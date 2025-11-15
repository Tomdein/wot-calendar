FROM python:3.11-slim

# Copy the local wot_calendar_config package
COPY config/ /app/config/

# Install the local package
RUN pip install /app/config/
