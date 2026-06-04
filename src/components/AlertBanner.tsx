import type { CoachingAlert } from "../utils/coaching";

export default function AlertBanner({ alert }: { alert: CoachingAlert }) {
  const isWarn = alert.severity === "warn";
  return (
    <div
      className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
        isWarn
          ? "border-amber-700 bg-amber-950/40 text-amber-200"
          : "border-sky-800 bg-sky-950/40 text-sky-200"
      }`}
    >
      <span aria-hidden className="flex-none">
        {isWarn ? "⚠️" : "ℹ️"}
      </span>
      <span>{alert.message}</span>
    </div>
  );
}
