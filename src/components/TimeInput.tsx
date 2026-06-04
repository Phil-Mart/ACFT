import { splitTime, timeToSeconds } from "../utils/time";
import { inputClass } from "./ui";

interface TimeInputProps {
  totalSeconds: number;
  onChange: (totalSeconds: number) => void;
}

// Minutes + seconds entry that emits a single second count.
export default function TimeInput({ totalSeconds, onChange }: TimeInputProps) {
  const { minutes, seconds } = splitTime(totalSeconds);

  const update = (m: number, s: number) => {
    const safeM = Number.isFinite(m) ? Math.max(0, m) : 0;
    const safeS = Number.isFinite(s) ? Math.min(59, Math.max(0, s)) : 0;
    onChange(timeToSeconds(safeM, safeS));
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={minutes}
        onChange={(e) => update(parseInt(e.target.value, 10) || 0, seconds)}
        className={`${inputClass} text-center`}
        aria-label="minutes"
      />
      <span className="text-lg font-semibold text-slate-400">:</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={59}
        value={seconds.toString().padStart(2, "0")}
        onChange={(e) => update(minutes, parseInt(e.target.value, 10) || 0)}
        className={`${inputClass} text-center`}
        aria-label="seconds"
      />
    </div>
  );
}
