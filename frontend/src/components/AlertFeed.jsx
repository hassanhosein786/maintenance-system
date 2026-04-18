export default function AlertFeed({ alerts, active }) {
  return (
    <div className="glass rounded-3xl border border-slate-700/60 p-5 shadow-glow">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-rose-300/80">Alerts</p>
          <h2 className="text-xl font-semibold text-white">Risk Events</h2>
        </div>
        <div className={`rounded-full px-3 py-1 text-xs ${active ? "bg-rose-500/15 text-rose-200" : "bg-slate-500/15 text-slate-300"}`}>
          {active ? "Action required" : "Stable"}
        </div>
      </div>
      <div className="space-y-3">
        {alerts.length === 0 ? (
          <p className="text-sm text-slate-400">No alerts yet. The asset is within safe operating range.</p>
        ) : (
          alerts.map((alert) => (
            <div key={`${alert.timestamp}-${alert.equipmentId}`} className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white">{alert.equipmentId}</p>
                  <p className="mt-1 text-sm text-slate-300">{alert.message}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-rose-200">{Math.round(alert.probability * 100)}%</p>
                  <p className="text-xs text-slate-400">{new Date(alert.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

