export default function MetricCard({ label, value, sublabel, accent = "cyan" }) {
  const accents = {
    cyan: "from-cyan-400/20 to-cyan-500/5 text-cyan-100 border-cyan-400/20",
    emerald: "from-emerald-400/20 to-emerald-500/5 text-emerald-100 border-emerald-400/20",
    amber: "from-amber-400/20 to-amber-500/5 text-amber-100 border-amber-400/20",
    rose: "from-rose-400/20 to-rose-500/5 text-rose-100 border-rose-400/20"
  };

  return (
    <div className={`glass rounded-2xl border bg-gradient-to-br ${accents[accent]} p-5 shadow-glow`}>
      <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{label}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <h3 className="text-3xl font-semibold text-white">{value}</h3>
      </div>
      {sublabel ? <p className="mt-2 text-sm text-slate-300">{sublabel}</p> : null}
    </div>
  );
}

