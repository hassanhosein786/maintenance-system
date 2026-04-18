from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "artifacts"
DATA_DIR.mkdir(parents=True, exist_ok=True)


@dataclass
class EquipmentProfile:
    equipment_id: str
    seed: int
    failure_cycle_start: int
    failure_cycle_length: int


def simulate_equipment(profile: EquipmentProfile, steps: int = 900) -> pd.DataFrame:
    rows = []
    for step in range(steps):
        healthy_wave = step / 14.0
        failure_window = profile.failure_cycle_start <= step < profile.failure_cycle_start + profile.failure_cycle_length
        proximity = max(0, step - profile.failure_cycle_start) / max(profile.failure_cycle_length, 1) if failure_window else 0

        temperature = 68 + 2.2 * __import__("math").sin(healthy_wave) + (8.5 * proximity if failure_window else 0) + ((profile.seed + step) % 5) * 0.15
        pressure = 104 + 1.1 * __import__("math").cos(step / 17.0) - (4.5 * proximity if failure_window else 0) + ((profile.seed + step) % 3) * 0.08
        vibration = 1.85 + 0.08 * __import__("math").sin(step / 8.0) + (1.7 * proximity if failure_window else 0) + ((profile.seed + step) % 4) * 0.02
        humidity = 42 + 1.6 * __import__("math").sin(step / 21.0) + (4.0 * proximity if failure_window else 0) + ((profile.seed + step) % 6) * 0.12

        rows.append(
            {
                "equipment_id": profile.equipment_id,
                "timestamp": pd.Timestamp("2025-01-01") + pd.Timedelta(minutes=step),
                "temperature": round(temperature, 3),
                "pressure": round(pressure, 3),
                "vibration": round(vibration, 4),
                "humidity": round(humidity, 3),
                "failure_label": 1 if failure_window and proximity > 0.45 else 0,
            }
        )

    return pd.DataFrame(rows)


def main():
    profiles = [
        EquipmentProfile("EQ-1001", 11, 620, 90),
        EquipmentProfile("EQ-1002", 22, 700, 110),
        EquipmentProfile("EQ-2001", 33, 560, 140),
        EquipmentProfile("EQ-3001", 44, 760, 80),
    ]

    frames = [simulate_equipment(profile) for profile in profiles]
    dataset = pd.concat(frames, ignore_index=True)
    dataset_path = DATA_DIR / "sensor_dataset.csv"
    dataset.to_csv(dataset_path, index=False)
    print(f"Saved dataset to {dataset_path}")


if __name__ == "__main__":
    main()

