from __future__ import annotations

import json
from collections import deque
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, roc_auc_score
from sklearn.model_selection import train_test_split

BASE_DIR = Path(__file__).resolve().parent.parent
ARTIFACT_DIR = BASE_DIR / "artifacts"
DATA_PATH = ARTIFACT_DIR / "sensor_dataset.csv"
MODEL_PATH = ARTIFACT_DIR / "model.pkl"
META_PATH = ARTIFACT_DIR / "metadata.json"


def build_training_frame(raw: pd.DataFrame) -> pd.DataFrame:
    rows = []

    for equipment_id, group in raw.sort_values("timestamp").groupby("equipment_id"):
        group = group.reset_index(drop=True)
        temp_window = deque(maxlen=10)
        pressure_window = deque(maxlen=10)
        vibration_window = deque(maxlen=10)
        humidity_window = deque(maxlen=10)

        for _, record in group.iterrows():
            temp_window.append(float(record["temperature"]))
            pressure_window.append(float(record["pressure"]))
            vibration_window.append(float(record["vibration"]))
            humidity_window.append(float(record["humidity"]))

            if len(temp_window) < 5:
                continue

            def ma(values):
                return sum(values[-5:]) / min(5, len(values))

            def trend(values):
                if len(values) < 5:
                    return 0.0
                return values[-1] - values[0]

            feature_row = {
                "temperature": temp_window[-1],
                "pressure": pressure_window[-1],
                "vibration": vibration_window[-1],
                "humidity": humidity_window[-1],
                "temp_ma5": ma(list(temp_window)),
                "pressure_ma5": ma(list(pressure_window)),
                "vibration_ma5": ma(list(vibration_window)),
                "humidity_ma5": ma(list(humidity_window)),
                "temp_trend": trend(list(temp_window)),
                "pressure_trend": trend(list(pressure_window)),
                "vibration_trend": trend(list(vibration_window)),
                "humidity_trend": trend(list(humidity_window)),
                "temp_std5": max(temp_window) - min(temp_window),
                "pressure_std5": max(pressure_window) - min(pressure_window),
                "vibration_std5": max(vibration_window) - min(vibration_window),
                "humidity_std5": max(humidity_window) - min(humidity_window),
                "vibration_to_temp_ratio": vibration_window[-1] / max(temp_window[-1], 1.0),
                "pressure_drop": pressure_window[-1] - ma(list(pressure_window)),
                "health_score_proxy": max(0.0, 100.0 - (vibration_window[-1] * 12.0 + max(0.0, temp_window[-1] - 72) * 1.5)),
                "failure_label": int(record["failure_label"]),
            }
            rows.append(feature_row)

    return pd.DataFrame(rows)


def main():
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Dataset not found at {DATA_PATH}. Run generate_dataset.py first.")

    raw = pd.read_csv(DATA_PATH, parse_dates=["timestamp"])
    data = build_training_frame(raw).dropna().reset_index(drop=True)

    feature_columns = [column for column in data.columns if column != "failure_label"]
    X = data[feature_columns]
    y = data["failure_label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    model = RandomForestClassifier(
        n_estimators=250,
        max_depth=12,
        min_samples_leaf=3,
        class_weight="balanced_subsample",
        random_state=42,
        n_jobs=-1,
    )

    model.fit(X_train, y_train)
    predictions = model.predict(X_test)
    probabilities = model.predict_proba(X_test)[:, 1]

    print(classification_report(y_test, predictions))
    print("ROC AUC:", round(roc_auc_score(y_test, probabilities), 4))

    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    META_PATH.write_text(
        json.dumps({"feature_columns": feature_columns, "target": "failure_label"}, indent=2),
        encoding="utf-8",
    )

    print(f"Saved model to {MODEL_PATH}")


if __name__ == "__main__":
    main()

