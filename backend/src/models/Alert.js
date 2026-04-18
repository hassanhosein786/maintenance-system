const mongoose = require("mongoose");

const AlertSchema = new mongoose.Schema(
  {
    equipmentId: { type: String, required: true, index: true },
    probability: { type: Number, required: true },
    status: { type: String, required: true },
    message: { type: String, required: true },
    threshold: { type: Number, required: true },
    readingCount: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Alert", AlertSchema);

