FROM python:3.10-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the Flask application
COPY app.py .
COPY train_model.py .
COPY daily_indian_aqi_dataset.csv .

# Train the model on startup
RUN python train_model.py

# Expose port for Flask (internal)
EXPOSE 5000

# Run Flask app
CMD ["python", "app.py"]
