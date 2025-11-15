FROM wot-calendar-config:latest

# Set working directory
WORKDIR /app


# Copy the database module
COPY ../database/ /app/database/

# Install the local config package and database dependencies
RUN pip install -r /app/database/requirements.txt

# Copy discord-bot requirements and install them
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy discord-bot source code
COPY src/ /app/src/

# Set Python path to include the app directory
ENV PYTHONPATH=/app

# Run the discord bot
CMD ["python", "src/bot.py"]
