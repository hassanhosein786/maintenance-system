import { useEffect, useMemo, useState } from "react";
import api from "./utils/api";
import MetricCard from "./components/MetricCard";
import SensorChart from "./components/SensorChart";
import AlertFeed from "./components/AlertFeed";

const equipmentOptions = ["EQ-1001", "EQ-1002", "EQ-2001", "EQ-3001"];
const alertThreshold = 0.7;

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

export default function App() {
  const [equipmentId, setEquipmentId] = useState("EQ-1001");
  const [readings, setReadings] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard(selectedEquipmentId = equipmentId) {
    try {
      setError("");
      const [dataResponse, predictionResponse, alertResponse] = await Promise.all([
        api.get("/data", { params: { equipmentId: selectedEquipmentId, limit: 120 } }),
        api.get("/prediction", { params: { equipmentId: selectedEquipmentId, windowSize: 30 } }),
        api.get("/alerts")
      ]);

      setReadings(dataResponse.data.readings || []);
      setPrediction(predictionResponse.data);
      setAlerts((alertResponse.data.alerts || []).filter((item) => item.equipmentId === selectedEquipmentId));
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(() => loadDashboard(), 3000);
    return () => clearInterval(interval);
  }, [equipmentId]);

  const chartData = useMemo(
    () =>
      readings.slice(-60).map((reading) => ({
        ...reading,
        timeLabel: formatTime(reading.timestamp)
      })),
    [readings]
  );

  const failureProbability = prediction?.failure_probability ?? 0;
  const healthScore = prediction?.health_score ?? 100;
  const atRisk = failureProbability > alertThreshold;

  const latestReading = readings[readings.length - 1];

  return (
    <div className="min-h-screen bg-transparent text-slate-100">
      <div className="grid-lines absolute inset-0 opacity-60" />
      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 rounded-3xl border border-slate-700/50 bg-slate-950/60 p-6 shadow-glow backdrop-blur md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">Industrial Intelligence</p>
            <h1 className="mt-2 text-3xl font-semibold text-white md:text-5xl">
              Predictive Maintenance Control Room
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-slate-300 md:text-base">
              Monitor compressor and turbine telemetry in real time, detect degradation, and surface
              failure risk before the equipment trips.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm text-slate-300">Equipment</label>
            <select
              value={equipmentId}
              onChange={(event) => setEquipmentId(event.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-white outline-none transition focus:border-cyan-400"
            >
              {equipmentOptions.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </div>
        </header>

        {error ? (
          <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Failure Probability"
            value={`${Math.round(failureProbability * 100)}%`}
            sublabel={`Threshold ${Math.round(alertThreshold * 100)}%`}
            accent={atRisk ? "rose" : "cyan"}
          />
          <MetricCard
            label="Health Score"
            value={`${healthScore.toFixed(1)}`}
            sublabel="Higher is healthier"
            accent={healthScore > 80 ? "emerald" : healthScore > 60 ? "amber" : "rose"}
          />
          <MetricCard
            label="Status"
            value={prediction?.status || (loading ? "Loading" : "Unknown")}
            sublabel="Model decision"
            accent={atRisk ? "amber" : "emerald"}
          />
          <MetricCard
            label="Last Reading"
            value={latestReading ? formatTime(latestReading.timestamp) : "--:--:--"}
            sublabel={latestReading ? `Vibration ${latestReading.vibration}` : "Waiting for telemetry"}
            accent="cyan"
          />
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
          <SensorChart data={chartData} />

          <div className="space-y-6">
            <div className="glass rounded-3xl border border-slate-700/60 p-5 shadow-glow">
              <p className="text-xs uppercase tracking-[0.25em] text-emerald-300/80">Equipment Health</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Status Indicator</h2>
              <div className="mt-5 flex items-center gap-4">
                <div
                  className={`flex min-w-32 items-center justify-center rounded-full border px-5 py-4 text-sm font-semibold uppercase tracking-[0.18em] whitespace-nowrap ${
                    atRisk
                      ? "border-rose-400/30 bg-rose-500/15 text-rose-100"
                      : "border-emerald-400/30 bg-emerald-500/15 text-emerald-100"
                  }`}
                >
                  {atRisk ? "At Risk" : "Healthy"}
                </div>
                <div>
                  <p className="text-sm text-slate-300">
                    The model is analyzing recent sensor trends, rolling averages, and short-term drift.
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    Increase in vibration and temperature while pressure drops is treated as a degradation signal.
                  </p>
                </div>
              </div>
            </div>

            <AlertFeed alerts={alerts.slice(0, 3)} active={atRisk} />
          </div>
        </section>
      </div>
    </div>
  );
}
