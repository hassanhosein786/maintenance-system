const express = require("express");
const SensorReading = require("../models/SensorReading");

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const { equipmentId, timestamp, temperature, pressure, vibration, humidity, source } = req.body;

    if (
      !equipmentId ||
      temperature === undefined ||
      pressure === undefined ||
      vibration === undefined ||
      humidity === undefined
    ) {
      return res.status(400).json({ error: "Missing required sensor fields" });
    }

    const reading = await SensorReading.create({
      equipmentId,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      temperature,
      pressure,
      vibration,
      humidity,
      source: source || "api"
    });

    res.status(201).json({ ok: true, reading });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

