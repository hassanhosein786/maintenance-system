const express = require("express");
const SensorReading = require("../models/SensorReading");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const { equipmentId, limit = 200 } = req.query;
    const filter = equipmentId ? { equipmentId } : {};

    const readings = await SensorReading.find(filter)
      .sort({ timestamp: 1 })
      .limit(Math.min(Number(limit) || 200, 1000))
      .lean();

    res.json({ count: readings.length, readings });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

