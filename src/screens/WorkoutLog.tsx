import { useMemo, useState } from "react";
import type { MetricType, WorkoutLogEntry } from "../types";
import { Button, Card, Field, Pill, inputClass } from "../components/ui";
import { useApp } from "../store";
import { formatHumanDate } from "../utils/date";
import { downloadFile, workoutLogToCsv } from "../utils/csvExport";
import { exportJson } from "../utils/storage";
import { todayIso } from "../utils/date";

type StatusFilter = "all" | "completed" | "skipped";
type MetricFilter = "all" | MetricType;

// Keyword match a workout to a metric (logged exercises carry no metric tag).
const METRIC_PATTERNS: Record<MetricType, RegExp> = {
  pushups: /push/i,
  plank: /plank|hollow|dead bug|core/i,
  twoMileRun: /run|interval|tempo|400|600|800|mile|stride|jog/i,
  deadlift: /deadlift|rdl|romanian|squat|lunge|carry|row|hex/i,
};

function matchesMetric(w: WorkoutLogEntry, metric: MetricType): boolean {
  const hay = [w.workoutType, ...w.exercises.map((e) => e.exerciseName)].join(" ");
  return METRIC_PATTERNS[metric].test(hay);
}

export default function WorkoutLog() {
  const { data, updateWorkout, deleteWorkout } = useApp();
  const [dateFilter, setDateFilter] = useState("");
  const [metricFilter, setMetricFilter] = useState<MetricFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [editing, setEditing] = useState<WorkoutLogEntry | null>(null);

  const filtered = useMemo(() => {
    return data.workoutLog
      .filter((w) => (dateFilter ? w.date === dateFilter : true))
      .filter((w) => (metricFilter === "all" ? true : matchesMetric(w, metricFilter)))
      .filter((w) =>
        statusFilter === "all"
          ? true
          : statusFilter === "completed"
            ? w.completed && !w.skipped
            : w.skipped,
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.workoutLog, dateFilter, metricFilter, statusFilter]);

  const exportCsv = () =>
    downloadFile(`acft-workouts-${todayIso()}.csv`, workoutLogToCsv(data.workoutLog), "text/csv");
  const exportAllJson = () =>
    downloadFile(`acft-backup-${todayIso()}.json`, exportJson(data), "application/json");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-50">Workout Log</h1>
        <p className="mt-0.5 text-sm text-slate-400">{data.workoutLog.length} sessions logged</p>
      </div>

      {/* Filters */}
      <Card className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date">
            <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Status">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)} className={inputClass}>
              <option value="all">All</option>
              <option value="completed">Completed</option>
              <option value="skipped">Skipped</option>
            </select>
          </Field>
        </div>
        <Field label="Metric focus">
          <select value={metricFilter} onChange={(e) => setMetricFilter(e.target.value as MetricFilter)} className={inputClass}>
            <option value="all">All</option>
            <option value="pushups">Push-ups</option>
            <option value="plank">Plank</option>
            <option value="twoMileRun">Run</option>
            <option value="deadlift">Deadlift</option>
          </select>
        </Field>
        {(dateFilter || metricFilter !== "all" || statusFilter !== "all") && (
          <button
            onClick={() => { setDateFilter(""); setMetricFilter("all"); setStatusFilter("all"); }}
            className="text-xs text-sky-400"
          >
            Clear filters
          </button>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={exportCsv} disabled={!data.workoutLog.length}>Export CSV</Button>
        <Button variant="secondary" onClick={exportAllJson}>Export JSON</Button>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <Card><p className="text-center text-sm text-slate-500">No matching workouts.</p></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((w) => (
            <Card key={w.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-100">{w.dayOfWeek} · {w.workoutType}</div>
                  <div className="text-xs text-slate-400">{formatHumanDate(w.date)} · Week {w.trainingWeek}</div>
                </div>
                {w.skipped ? <Pill tone="amber">Skipped</Pill> : <Pill tone="emerald">Completed</Pill>}
              </div>

              {w.exercises.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm">
                  {w.exercises.map((e) => (
                    <li key={e.id} className="flex justify-between gap-2 text-slate-300">
                      <span>{e.completed ? "✅" : "⬜️"} {e.exerciseName}</span>
                      <span className="flex-none text-slate-400">{e.actual || e.target}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-400">
                {w.sessionRpe != null && <span>RPE {w.sessionRpe}</span>}
                {w.painScore != null && <span>Pain {w.painScore}</span>}
                {w.notes && <span className="italic">“{w.notes}”</span>}
              </div>

              <div className="mt-3 flex gap-2">
                <Button variant="ghost" className="flex-1" onClick={() => setEditing(w)}>Edit</Button>
                <Button variant="danger" className="flex-1" onClick={() => { if (confirm("Delete this workout?")) deleteWorkout(w.id); }}>Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {editing && (
        <WorkoutEditor
          entry={editing}
          onClose={() => setEditing(null)}
          onSave={(w) => { updateWorkout(w); setEditing(null); }}
        />
      )}
    </div>
  );
}

// ---- Inline edit modal -----------------------------------------------------

function WorkoutEditor({ entry, onClose, onSave }: {
  entry: WorkoutLogEntry;
  onClose: () => void;
  onSave: (w: WorkoutLogEntry) => void;
}) {
  const [draft, setDraft] = useState<WorkoutLogEntry>(structuredClone(entry));
  const num = (v: string) => (v === "" ? undefined : Number(v));

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose}>
      <div
        className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-slate-800 bg-slate-900 p-4 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">Edit Workout</h2>
          <button onClick={onClose} className="text-slate-400">✕</button>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date">
              <input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Training week">
              <input type="number" min={1} max={12} value={draft.trainingWeek} onChange={(e) => setDraft({ ...draft, trainingWeek: Number(e.target.value) || 1 })} className={inputClass} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Session RPE">
              <input type="number" min={1} max={10} value={draft.sessionRpe ?? ""} onChange={(e) => setDraft({ ...draft, sessionRpe: num(e.target.value) })} className={inputClass} />
            </Field>
            <Field label="Pain">
              <input type="number" min={0} max={10} value={draft.painScore ?? ""} onChange={(e) => setDraft({ ...draft, painScore: num(e.target.value) })} className={inputClass} />
            </Field>
          </div>

          <Field label="Status">
            <select
              value={draft.skipped ? "skipped" : "completed"}
              onChange={(e) => {
                const skipped = e.target.value === "skipped";
                setDraft({ ...draft, skipped, completed: !skipped });
              }}
              className={inputClass}
            >
              <option value="completed">Completed</option>
              <option value="skipped">Skipped</option>
            </select>
          </Field>

          <Field label="Notes">
            <input type="text" value={draft.notes ?? ""} onChange={(e) => setDraft({ ...draft, notes: e.target.value || undefined })} className={inputClass} />
          </Field>

          {draft.exercises.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-400">Exercises</div>
              {draft.exercises.map((ex, i) => (
                <div key={ex.id} className="rounded-xl border border-slate-800 p-2">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-200">{ex.exerciseName}</span>
                    <label className="flex items-center gap-1 text-xs text-slate-400">
                      <input
                        type="checkbox"
                        checked={ex.completed}
                        onChange={(e) => {
                          const exercises = [...draft.exercises];
                          exercises[i] = { ...ex, completed: e.target.checked };
                          setDraft({ ...draft, exercises });
                        }}
                      />
                      done
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder={ex.target}
                    value={ex.actual ?? ""}
                    onChange={(e) => {
                      const exercises = [...draft.exercises];
                      exercises[i] = { ...ex, actual: e.target.value || undefined };
                      setDraft({ ...draft, exercises });
                    }}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={() => onSave(draft)}>Save</Button>
        </div>
      </div>
    </div>
  );
}
