const express = require("express");
const SensorReading = require("../models/SensorReading");
const Alert = require("../models/Alert");
const { requestPrediction } = require("../services/mlService");
const { logAlert } = require("../services/alertService");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const equipmentId = req.query.equipmentId || "EQ-1001";
    const windowSize = Math.min(Number(req.query.windowSize) || 30, 200);
    const threshold = Number(process.env.ALERT_THRESHOLD || 0.7);

    const readings = await SensorReading.find({ equipmentId })
      .sort({ timestamp: -1 })
      .limit(windowSize)
      .lean();

    const orderedReadings = readings.reverse();

    if (orderedReadings.length < 5) {
      return res.status(400).json({
        error: "Not enough sensor history to generate a prediction",
        required: 5,
        received: orderedReadings.length
      });
    }

    const prediction = await requestPrediction(process.env.ML_SERVICE_URL, {
      equipmentId,
      readings: orderedReadings
    });

    if (prediction.failure_probability > threshold) {
      const recentAlert = await Alert.findOne({
        equipmentId,
        timestamp: { $gte: new Date(Date.now() - 5 * 60 * 1000) }
      })
        .sort({ timestamp: -1 })
        .lean();

      if (!recentAlert) {
        await logAlert({
          equipmentId,
          probability: prediction.failure_probability,
          status: prediction.status,
          threshold,
          readingCount: orderedReadings.length
        });
      }
    }

    res.json({
      equipmentId,
      windowSize: orderedReadings.length,
      ...prediction
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
