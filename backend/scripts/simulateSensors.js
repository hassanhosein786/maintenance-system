require("dotenv").config();

const axios = require("axios");

const backendUrl = process.env.BACKEND_URL || "http://127.0.0.1:5000";
const equipmentIds = ["EQ-1001", "EQ-1002", "EQ-2001", "EQ-3001"];

function seasonalNoise(step, amplitude) {
  return Math.sin(step / 8) * amplitude;
}

function generateReading(step, equipmentId) {
  const cycle = step % 240;
  const failureBand = cycle > 170;
  const baseTemp = 68 + seasonalNoise(step, 2.5);
  const basePressure = 104 + seasonalNoise(step, 1.2);
  const baseVibration = 1.9 + seasonalNoise(step, 0.08);
  const baseHumidity = 41 + seasonalNoise(step, 2);

  const degradation = failureBand ? (cycle - 170) / 18 : 0;

  return {
    equipmentId,
    timestamp: new Date(Date.now() - (240 - step) * 60000).toISOString(),
    temperature: Number((baseTemp + degradation * 8 + Math.random() * 1.2).toFixed(2)),
    pressure: Number((basePressure - degradation * 4 + Math.random() * 0.6).toFixed(2)),
    vibration: Number((baseVibration + degradation * 1.6 + Math.random() * 0.05).toFixed(3)),
    humidity: Number((baseHumidity + degradation * 5 + Math.random() * 1.5).toFixed(2)),
    source: "simulator"
  };
}

async function main() {
  for (const equipmentId of equipmentIds) {
    for (let step = 0; step < 240; step += 1) {
      const payload = generateReading(step, equipmentId);
      await axios.post(`${backendUrl}/sensor-data`, payload);
    }
  }

  console.log("Sensor simulation complete");
}

main().catch((error) => {
  console.error("Simulation failed:", error.message);
  process.exit(1);
});
