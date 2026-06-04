interface ProgressBarProps {
  value: number; // 0..1
  label?: string;
  className?: string;
}

// Pick a bar color by completion level for quick visual scanning.
function barColor(pct: number): string {
  if (pct >= 100) return "bg-emerald-500";
  if (pct >= 66) return "bg-emerald-400";
  if (pct >= 33) return "bg-amber-400";
  return "bg-sky-400";
}

export default function ProgressBar({ value, label, className = "" }: ProgressBarProps) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div className={className}>
      {label && (
        <div className="mb-1 flex justify-between text-xs text-slate-400">
          <span>{label}</span>
          <span className="font-medium text-slate-200">{pct}%</span>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor(pct)}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
