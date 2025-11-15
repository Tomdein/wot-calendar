FROM wot-calendar-config:latest

# Set working directory
WORKDIR /app

# Copy the database module
COPY ../database/ /app/database/

# Install the local config package and database dependencies
RUN pip install -r /app/database/requirements.txt

# Copy scheduler requirements and install them
COPY requirements.txt /app/
RUN pip install -r requirements.txt

# Copy scheduler source code
COPY src/ /app/src/

# Set Python path to include the app directory
ENV PYTHONPATH=/app

# Run the scheduler
CMD ["python", "src/main.py"]
