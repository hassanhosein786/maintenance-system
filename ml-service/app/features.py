from statistics import mean


def _safe_mean(values):
    return mean(values) if values else 0.0


def _safe_trend(window):
    if len(window) < 2:
        return 0.0
    return window[-1] - window[0]


def build_features(readings):
    if len(readings) < 5:
        raise ValueError("At least 5 readings are required for prediction")

    ordered = sorted(readings, key=lambda item: item["timestamp"])
    recent = ordered[-10:]
    last = recent[-1]

    def series(name):
        return [float(item[name]) for item in recent]

    temp = series("temperature")
    pressure = series("pressure")
    vibration = series("vibration")
    humidity = series("humidity")

    feature_map = {
        "temperature": temp[-1],
        "pressure": pressure[-1],
        "vibration": vibration[-1],
        "humidity": humidity[-1],
        "temp_ma5": _safe_mean(temp[-5:]),
        "pressure_ma5": _safe_mean(pressure[-5:]),
        "vibration_ma5": _safe_mean(vibration[-5:]),
        "humidity_ma5": _safe_mean(humidity[-5:]),
        "temp_trend": _safe_trend(temp[-5:]),
        "pressure_trend": _safe_trend(pressure[-5:]),
        "vibration_trend": _safe_trend(vibration[-5:]),
        "humidity_trend": _safe_trend(humidity[-5:]),
        "temp_std5": (max(temp[-5:]) - min(temp[-5:])) if len(temp) >= 5 else 0.0,
        "pressure_std5": (max(pressure[-5:]) - min(pressure[-5:])) if len(pressure) >= 5 else 0.0,
        "vibration_std5": (max(vibration[-5:]) - min(vibration[-5:])) if len(vibration) >= 5 else 0.0,
        "humidity_std5": (max(humidity[-5:]) - min(humidity[-5:])) if len(humidity) >= 5 else 0.0,
        "vibration_to_temp_ratio": vibration[-1] / max(temp[-1], 1.0),
        "pressure_drop": pressure[-1] - _safe_mean(pressure[:5]),
        "health_score_proxy": max(0.0, 100.0 - (vibration[-1] * 12.0 + max(0.0, temp[-1] - 72) * 1.5))
    }

    return feature_map, ordered

