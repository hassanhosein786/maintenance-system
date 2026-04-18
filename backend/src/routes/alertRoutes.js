const express = require("express");
const Alert = require("../models/Alert");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const alerts = await Alert.find().sort({ timestamp: -1 }).limit(100).lean();
    res.json({ count: alerts.length, alerts });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

