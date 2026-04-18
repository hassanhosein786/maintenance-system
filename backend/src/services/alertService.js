const Alert = require("../models/Alert");

async function logAlert({ equipmentId, probability, status, threshold, readingCount }) {
  const message = `Failure probability ${probability.toFixed(3)} exceeded threshold ${threshold}`;
  return Alert.create({
    equipmentId,
    probability,
    status,
    message,
    threshold,
    readingCount
  });
}

module.exports = { logAlert };

