import { useState } from "react";
import type { ExerciseLogEntry } from "../types";
import { inputClass } from "./ui";

interface ExerciseLoggerProps {
  entry: ExerciseLogEntry;
  onChange: (entry: ExerciseLogEntry) => void;
}

// One logging row: checkbox + target, expandable for actual/RPE/pain/notes.
export default function ExerciseLogger({ entry, onChange }: ExerciseLoggerProps) {
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<ExerciseLogEntry>) => onChange({ ...entry, ...patch });

  const numOrUndef = (v: string): number | undefined => {
    if (v === "") return undefined;
    const n = Number(v);
    return Number.isNaN(n) ? undefined : n;
  };

  return (
    <div className={`rounded-xl border p-3 ${entry.completed ? "border-emerald-700 bg-emerald-950/30" : "border-slate-800 bg-slate-900/40"}`}>
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => set({ completed: !entry.completed })}
          aria-label={entry.completed ? "Mark incomplete" : "Mark complete"}
          className={`mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-lg border-2 text-sm font-bold ${
            entry.completed
              ? "border-emerald-500 bg-emerald-500 text-white"
              : "border-slate-600 text-transparent"
          }`}
        >
          ✓
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-medium text-slate-100">{entry.exerciseName}</span>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="flex-none text-xs text-sky-400"
            >
              {open ? "Hide" : "Log"}
            </button>
          </div>
          <div className="text-sm text-emerald-300">{entry.target}</div>
        </div>
      </div>

      {open && (
        <div className="mt-3 space-y-2 border-t border-slate-800 pt-3">
          <input
            type="text"
            placeholder="Actual result (e.g. 3×8 @ 285)"
            value={entry.actual ?? ""}
            onChange={(e) => set({ actual: e.target.value || undefined })}
            className={inputClass}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={10}
              placeholder="RPE 1-10"
              value={entry.rpe ?? ""}
              onChange={(e) => set({ rpe: numOrUndef(e.target.value) })}
              className={inputClass}
            />
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={10}
              placeholder="Pain 0-10"
              value={entry.painScore ?? ""}
              onChange={(e) => set({ painScore: numOrUndef(e.target.value) })}
              className={inputClass}
            />
          </div>
          <input
            type="text"
            placeholder="Notes"
            value={entry.notes ?? ""}
            onChange={(e) => set({ notes: e.target.value || undefined })}
            className={inputClass}
          />
        </div>
      )}
    </div>
  );
}
