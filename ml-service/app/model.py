import json
from pathlib import Path

import joblib

from .config import META_PATH, MODEL_PATH


def load_model():
  if not MODEL_PATH.exists():
    raise FileNotFoundError(
      f"Model artifact not found at {MODEL_PATH}. Run scripts/train_model.py first."
    )

  model = joblib.load(MODEL_PATH)
  feature_columns = []

  if META_PATH.exists():
    feature_columns = json.loads(META_PATH.read_text(encoding="utf-8")).get("feature_columns", [])

  return model, feature_columns

