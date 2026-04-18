const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const sensorRoutes = require("./routes/sensorRoutes");
const dataRoutes = require("./routes/dataRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const alertRoutes = require("./routes/alertRoutes");

function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan("dev"));

  app.get("/health", (req, res) => {
    res.json({ ok: true, service: "backend" });
  });

  app.use("/sensor-data", sensorRoutes);
  app.use("/data", dataRoutes);
  app.use("/prediction", predictionRoutes);
  app.use("/alerts", alertRoutes);

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
      error: "Internal server error",
      message: err.message
    });
  });

  return app;
}

module.exports = { createApp };

