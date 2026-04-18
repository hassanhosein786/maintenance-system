const mongoose = require("mongoose");

const SensorReadingSchema = new mongoose.Schema(
  {
    equipmentId: { type: String, required: true, index: true },
    timestamp: { type: Date, required: true, index: true },
    temperature: { type: Number, required: true },
    pressure: { type: Number, required: true },
    vibration: { type: Number, required: true },
    humidity: { type: Number, required: true },
    source: { type: String, default: "simulator" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("SensorReading", SensorReadingSchema);

