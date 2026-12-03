FROM python:3.13-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/backend:/app/audio-gateway

COPY apps/backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY apps/backend ./backend
COPY apps/audio-gateway ./audio-gateway

EXPOSE 8001
CMD ["uvicorn", "main:app", "--app-dir", "/app/audio-gateway", "--host", "0.0.0.0", "--port", "8001"]
