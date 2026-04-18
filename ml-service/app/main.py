from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from .features import build_features
from .model import load_model

app = FastAPI(title="Predictive Maintenance ML Service", version="1.0.0")


class Reading(BaseModel):
    timestamp: str
    temperature: float
    pressure: float
    vibration: float
    humidity: float


class PredictRequest(BaseModel):
    equipmentId: str = Field(default="EQ-1001")
    readings: list[Reading]


@app.get("/health")
def health():
    return {"ok": True, "service": "ml-service"}


@app.post("/predict")
def predict(payload: PredictRequest):
    try:
        model, feature_columns = load_model()
        feature_map, ordered = build_features([reading.model_dump() for reading in payload.readings])
        feature_columns = feature_columns or list(feature_map.keys())

        vector = [[feature_map[column] for column in feature_columns]]
        probability = float(model.predict_proba(vector)[0][1])

        return {
            "equipmentId": payload.equipmentId,
            "failure_probability": round(probability, 4),
            "status": "At Risk" if probability >= 0.7 else "Healthy",
            "health_score": round(max(0.0, 100.0 - probability * 100.0), 2),
            "latest_reading": ordered[-1],
            "feature_snapshot": {key: round(float(value), 4) for key, value in feature_map.items()}
        }
    except FileNotFoundError as error:
        raise HTTPException(status_code=503, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))

