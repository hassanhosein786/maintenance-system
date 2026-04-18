# Predictive Maintenance System

An end-to-end predictive maintenance demo for industrial equipment such as LNG compressors or turbines.

## Architecture

`Sensor Simulation -> Node.js Backend -> MongoDB -> Python ML Service -> React Dashboard`

## Project Structure

```text
maintenance-system/
  backend/
  ml-service/
  frontend/
  docker-compose.yml
```

## Features

- Simulated industrial sensor streams for temperature, pressure, vibration, and humidity
- Time-series failure patterns with degradation before failure
- Random Forest model trained in Python
- Node.js API for sensor ingestion, data retrieval, and prediction requests
- React dashboard with live charts, health status, alerts, and failure probability
- MongoDB storage for readings and alerts
- Docker support for local development

## Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB 6+

## Setup

### 1. ML service

```bash
cd ml-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python scripts/generate_dataset.py
python scripts/train_model.py
uvicorn app.main:app --reload --port 5001
```

The training step creates `ml-service/artifacts/model.pkl`, which the prediction API requires.

### 2. Backend

```bash
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

To seed realistic telemetry, you can post generated readings with:

```bash
cd backend
npm run simulate
```

### 3. Frontend

```bash
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

## Local URLs

- Backend API: `http://localhost:5000`
- ML service: `http://localhost:5001`
- Frontend: `http://localhost:5173`

## API Endpoints

### Backend

- `POST /sensor-data`
- `GET /data`
- `GET /prediction`
- `GET /alerts`

### ML Service

- `POST /predict`

## Sample Flow

1. Run the ML service and train the model.
2. Start MongoDB and the Node backend.
3. Post or stream sensor data into `POST /sensor-data`.
4. Open the dashboard and watch the prediction score and alert state update.

## Docker

You can start the stack with Docker Compose:

```bash
docker compose up --build
```

If you use Docker, train the ML model first so the mounted `artifacts/model.pkl` file exists.
