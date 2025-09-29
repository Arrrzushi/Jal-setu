# JalSetu Water Quality Monitoring System - Dockerfile
FROM python:3.9-slim

# Set working directory
WORKDIR /app

# Copy requirements and install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application files
COPY . .

# Expose port
EXPOSE 8081

# Set environment variables
ENV PYTHONUNBUFFERED=1

# Run the application
CMD ["python", "api_server.py"]
