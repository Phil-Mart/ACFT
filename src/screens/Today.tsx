import { useEffect, useMemo, useState } from "react";
import type { DayWorkout, ExerciseLogEntry, WorkoutLogEntry } from "../types";
import ExerciseLogger from "../components/ExerciseLogger";
import AlertBanner from "../components/AlertBanner";
import { Button, Card, Field, inputClass } from "../components/ui";
import { useApp, activeTrainingWeek } from "../store";
import { getMinimumEffectiveWeek, getWeekSchedule, isDeloadWeek } from "../data/trainingPlan";
import { dayNameToday, todayIso } from "../utils/date";
import { uid } from "../utils/storage";
import { PAIN_THRESHOLD } from "../utils/coaching";

// Build fresh log drafts from a planned workout, resolving adaptive targets.
function buildDrafts(workout: DayWorkout, metrics: Parameters<DayWorkout["exercises"][number]["target"]>[0]): ExerciseLogEntry[] {
  return workout.exercises.map((e) => ({
    id: uid(),
    exerciseName: e.name,
    target: e.target(metrics),
    completed: false,
  }));
}

export default function Today() {
  const { data, currentMetrics, addWorkout } = useApp();
  const week = activeTrainingWeek(data.settings);
  const meMode = data.settings.minimumEffectiveMode;

  const schedule = useMemo(
    () => (meMode ? getMinimumEffectiveWeek() : getWeekSchedule(week, currentMetrics)),
    [meMode, week, currentMetrics],
  );

  const defaultDay = useMemo(() => {
    const today = dayNameToday();
    return schedule.some((d) => d.dayOfWeek === today) ? today : schedule[0].dayOfWeek;
  }, [schedule]);

  const [selectedDay, setSelectedDay] = useState(defaultDay);
  useEffect(() => setSelectedDay(defaultDay), [defaultDay]);

  const workout = useMemo(
    () => schedule.find((d) => d.dayOfWeek === selectedDay) ?? schedule[0],
    [schedule, selectedDay],
  );

  // Logging drafts + session-level fields.
  const [drafts, setDrafts] = useState<ExerciseLogEntry[]>([]);
  const [sessionRpe, setSessionRpe] = useState<string>("");
  const [painScore, setPainScore] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  // Rebuild drafts whenever the selected workout changes.
  useEffect(() => {
    setDrafts(buildDrafts(workout, currentMetrics));
    setSessionRpe("");
    setPainScore("");
    setNotes("");
    setSavedMsg("");
  }, [workout, currentMetrics]);

  const isRestDay = workout.workoutType === "Rest";

  // Live pain warning from any exercise or the session field.
  const painHigh =
    (Number(painScore) || 0) >= PAIN_THRESHOLD ||
    drafts.some((d) => (d.painScore ?? 0) >= PAIN_THRESHOLD);

  const numOrUndef = (v: string) => (v === "" ? undefined : Number(v));

  const save = (completed: boolean, skipped: boolean) => {
    const entry: WorkoutLogEntry = {
      id: uid(),
      date: todayIso(),
      trainingWeek: week,
      dayOfWeek: workout.dayOfWeek,
      workoutType: workout.workoutType,
      completed,
      skipped,
      exercises: skipped ? [] : drafts,
      notes: notes || undefined,
      sessionRpe: numOrUndef(sessionRpe),
      painScore: numOrUndef(painScore),
    };
    addWorkout(entry);
    setSavedMsg(skipped ? "Workout skipped and logged." : "Workout saved to your log. 💪");
    // Reset drafts for a clean slate.
    setDrafts(buildDrafts(workout, currentMetrics));
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-50">Today</h1>
        <p className="mt-0.5 text-sm text-slate-400">
          {meMode ? "Minimum Effective Week" : `Week ${week}`} · what do I do today?
        </p>
      </div>

      {/* Day / session picker */}
      <div className="-mx-4 overflow-x-auto px-4">
        <div className="flex gap-2">
          {schedule.map((d) => (
            <button
              key={d.dayOfWeek}
              onClick={() => setSelectedDay(d.dayOfWeek)}
              className={`flex-none rounded-xl px-3 py-2 text-sm font-medium ${
                d.dayOfWeek === selectedDay
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              {d.dayOfWeek.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      {isDeloadWeek(week) && !meMode && (
        <AlertBanner alert={{ id: "deload", severity: "info", message: "Deload week: keep loads and volume lighter than usual." }} />
      )}

      {painHigh && (
        <AlertBanner alert={{ id: "pain", severity: "warn", message: "Pain score is high. Reduce volume, avoid max testing, and choose lower-impact work today." }} />
      )}

      <Card>
        <div className="mb-1 text-xs uppercase tracking-wide text-slate-500">{workout.dayOfWeek}</div>
        <h2 className="text-lg font-semibold text-slate-100">{workout.title}</h2>
      </Card>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-700 bg-emerald-950/40 p-3 text-sm text-emerald-200">
          {savedMsg}
        </div>
      )}

      {isRestDay ? (
        <Card>
          <p className="text-slate-300">Full rest day. Optional easy walk or mobility. No max testing unless you add it manually.</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {drafts.map((d, i) => (
            <ExerciseLogger
              key={d.id}
              entry={d}
              onChange={(updated) =>
                setDrafts((prev) => prev.map((x, idx) => (idx === i ? updated : x)))
              }
            />
          ))}
        </div>
      )}

      {/* Session summary fields */}
      <Card className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Session RPE (1-10)">
            <input type="number" inputMode="numeric" min={1} max={10} value={sessionRpe} onChange={(e) => setSessionRpe(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pain (0-10)">
            <input type="number" inputMode="numeric" min={0} max={10} value={painScore} onChange={(e) => setPainScore(e.target.value)} className={inputClass} />
          </Field>
        </div>
        <Field label="Add note">
          <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How did it feel?" className={inputClass} />
        </Field>
      </Card>

      <div className="grid grid-cols-2 gap-3 pb-2">
        <Button variant="primary" onClick={() => save(true, false)}>Complete Workout</Button>
        <Button variant="ghost" onClick={() => save(false, true)}>Skip Workout</Button>
      </div>
    </div>
  );
}
