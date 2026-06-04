import type { ReactNode } from "react";
import ProgressBar from "./ProgressBar";
import { Card } from "./ui";

export interface MetricRow {
  label: string;
  value: ReactNode;
}

interface MetricCardProps {
  title: string;
  icon?: string;
  progress: number; // 0..1
  rows: MetricRow[];
  footer?: ReactNode;
}

export default function MetricCard({ title, icon, progress, rows, footer }: MetricCardProps) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-100">
          {icon && <span aria-hidden>{icon}</span>}
          {title}
        </h3>
        <span className="text-sm font-bold text-emerald-400">
          {Math.round(Math.min(1, Math.max(0, progress)) * 100)}%
        </span>
      </div>

      <ProgressBar value={progress} className="mb-3" />

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
        {rows.map((r) => (
          <div key={r.label} className="flex flex-col">
            <dt className="text-xs text-slate-400">{r.label}</dt>
            <dd className="text-sm font-semibold text-slate-100">{r.value}</dd>
          </div>
        ))}
      </dl>

      {footer && <div className="mt-3 border-t border-slate-800 pt-3 text-sm text-slate-300">{footer}</div>}
    </Card>
  );
}
