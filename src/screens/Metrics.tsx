import { useState } from "react";
import type { MetricEntry, MetricType } from "../types";
import { Button, Card, Field, SectionTitle, Stat, inputClass } from "../components/ui";
import TimeInput from "../components/TimeInput";
import ChartCard from "../components/ChartCard";
import { useApp } from "../store";
import { metricProgress, progressPercent } from "../utils/progress";
import { secondsToTime } from "../utils/time";
import { getMilePace } from "../utils/trainingTargets";
import { bestEntry, lastEntry, METRIC_LABELS, metricSeries } from "../utils/metrics";
import { formatHumanDate, todayIso } from "../utils/date";
import { uid } from "../utils/storage";
import { downloadFile, metricEntriesToCsv } from "../utils/csvExport";

const METRIC_OPTIONS: MetricType[] = ["pushups", "plank", "twoMileRun", "deadlift"];

export default function Metrics() {
  const { data, currentMetrics, addMetricEntry, deleteMetricEntry } = useApp();
  const goals = data.profile.goals;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-50">Metrics</h1>
        <p className="mt-0.5 text-sm text-slate-400">Record test results and track progress.</p>
      </div>

      <TestEntryForm onAdd={addMetricEntry} />

      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          disabled={!data.metricEntries.length}
          onClick={() =>
            downloadFile(`acft-metrics-${todayIso()}.csv`, metricEntriesToCsv(data.metricEntries), "text/csv")
          }
        >
          Export Metrics CSV
        </Button>
      </div>

      {METRIC_OPTIONS.map((type) => {
        const p = metricProgress(type, currentMetrics, goals);
        const last = lastEntry(data.metricEntries, type);
        const best = bestEntry(data.metricEntries, type);
        const series = metricSeries(data.metricEntries, type);
        const isTime = type === "plank" || type === "twoMileRun";
        const fmt = (v: number) => (isTime ? secondsToTime(v) : String(v));
        const unitLabel = type === "deadlift" ? " lb" : type === "pushups" ? " reps" : "";

        return (
          <div key={type} className="space-y-3">
            <SectionTitle>{METRIC_LABELS[type]}</SectionTitle>
            <Card>
              <div className="grid grid-cols-2 gap-y-3">
                <Stat label="Current best" value={`${fmt(p.current)}${unitLabel}`} />
                <Stat label="Goal" value={`${fmt(p.goal)}${unitLabel}`} />
                <Stat label="Gap" value={`${fmt(p.gap)}${unitLabel}`} />
                <Stat label="Progress" value={`${progressPercent(p.progress)}%`} />
                <Stat label="Last test" value={last ? `${fmt(last.value)} · ${formatHumanDate(last.date)}` : "—"} />
                <Stat label="Best test" value={best ? `${fmt(best.value)} · ${formatHumanDate(best.date)}` : "—"} />
                {type === "twoMileRun" && (
                  <>
                    <Stat label="Current pace" value={`${secondsToTime(getMilePace(p.current))}/mi`} />
                    <Stat label="Goal pace" value={`${secondsToTime(getMilePace(p.goal))}/mi`} />
                  </>
                )}
              </div>
            </Card>
            <ChartCard
              title={`${METRIC_LABELS[type]} trend`}
              data={series.map((e) => ({ date: e.date, value: e.value }))}
              goal={p.goal}
              format={fmt}
              invertY={type === "twoMileRun"}
            />
            {series.length > 0 && (
              <Card>
                <div className="mb-2 text-xs font-medium text-slate-400">Entries</div>
                <ul className="space-y-1 text-sm">
                  {[...series].reverse().map((e) => (
                    <li key={e.id} className="flex items-center justify-between gap-2 text-slate-300">
                      <span>{formatHumanDate(e.date)} · {fmt(e.value)}{unitLabel}{e.reps ? ` ×${e.reps}` : ""}</span>
                      <button onClick={() => deleteMetricEntry(e.id)} className="flex-none text-xs text-red-400">Delete</button>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---- Test entry form -------------------------------------------------------

function TestEntryForm({ onAdd }: { onAdd: (m: MetricEntry) => void }) {
  const [type, setType] = useState<MetricType>("pushups");
  const [date, setDate] = useState(todayIso());
  const [notes, setNotes] = useState("");
  const [pain, setPain] = useState("");

  // Per-metric fields
  const [pushups, setPushups] = useState("");
  const [timeLimit, setTimeLimit] = useState("");
  const [plankSec, setPlankSec] = useState(0);
  const [runSec, setRunSec] = useState(0);
  const [avgHr, setAvgHr] = useState("");
  const [route, setRoute] = useState("");
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("3");
  const [barType, setBarType] = useState("Hex bar");
  const [rpe, setRpe] = useState("");
  const [msg, setMsg] = useState("");

  const num = (v: string) => (v === "" ? undefined : Number(v));

  const reset = () => {
    setPushups(""); setTimeLimit(""); setPlankSec(0); setRunSec(0);
    setAvgHr(""); setRoute(""); setWeight(""); setReps("3"); setRpe("");
    setNotes(""); setPain("");
  };

  const submit = () => {
    let value = 0;
    let unit: MetricEntry["unit"] = "reps";
    let entryReps: number | undefined;
    let entryRpe: number | undefined;
    let extraNotes = notes;

    if (type === "pushups") {
      value = Number(pushups) || 0;
      unit = "reps";
      if (timeLimit) extraNotes = `Time limit: ${timeLimit}. ${extraNotes}`.trim();
    } else if (type === "plank") {
      value = plankSec;
      unit = "seconds";
    } else if (type === "twoMileRun") {
      value = runSec;
      unit = "seconds";
      const bits = [avgHr && `HR ${avgHr}`, route && `Route: ${route}`].filter(Boolean).join(" · ");
      if (bits) extraNotes = `${bits}. ${extraNotes}`.trim();
    } else if (type === "deadlift") {
      value = Number(weight) || 0;
      unit = "lb";
      entryReps = Number(reps) || undefined;
      entryRpe = num(rpe);
      extraNotes = `${barType}. ${extraNotes}`.trim();
    }

    if (value <= 0) {
      setMsg("Enter a value above 0.");
      return;
    }

    onAdd({
      id: uid(),
      date,
      metricType: type,
      value,
      unit,
      reps: entryReps,
      rpe: entryRpe,
      painScore: num(pain),
      notes: extraNotes || undefined,
    });
    setMsg("Test result saved.");
    reset();
  };

  return (
    <Card className="space-y-3">
      <SectionTitle>Log a Test Result</SectionTitle>

      <Field label="Metric">
        <select value={type} onChange={(e) => { setType(e.target.value as MetricType); setMsg(""); }} className={inputClass}>
          <option value="pushups">Push-ups</option>
          <option value="plank">Plank</option>
          <option value="twoMileRun">Two-Mile Run</option>
          <option value="deadlift">Deadlift</option>
        </select>
      </Field>

      <Field label="Date">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
      </Field>

      {type === "pushups" && (
        <>
          <Field label="Max clean push-ups">
            <input type="number" inputMode="numeric" value={pushups} onChange={(e) => setPushups(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Time limit (optional)">
            <input type="text" placeholder="e.g. 2:00" value={timeLimit} onChange={(e) => setTimeLimit(e.target.value)} className={inputClass} />
          </Field>
        </>
      )}

      {type === "plank" && (
        <Field label="Max hold (min : sec)">
          <TimeInput totalSeconds={plankSec} onChange={setPlankSec} />
        </Field>
      )}

      {type === "twoMileRun" && (
        <>
          <Field label="Time (min : sec)">
            <TimeInput totalSeconds={runSec} onChange={setRunSec} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Avg HR (optional)">
              <input type="number" inputMode="numeric" value={avgHr} onChange={(e) => setAvgHr(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Route (optional)">
              <input type="text" value={route} onChange={(e) => setRoute(e.target.value)} className={inputClass} />
            </Field>
          </div>
        </>
      )}

      {type === "deadlift" && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Weight (lb)">
              <input type="number" inputMode="numeric" value={weight} onChange={(e) => setWeight(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Reps">
              <input type="number" inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Bar type">
              <input type="text" value={barType} onChange={(e) => setBarType(e.target.value)} className={inputClass} />
            </Field>
            <Field label="RPE">
              <input type="number" inputMode="numeric" min={1} max={10} value={rpe} onChange={(e) => setRpe(e.target.value)} className={inputClass} />
            </Field>
          </div>
        </>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Pain (optional)">
          <input type="number" inputMode="numeric" min={0} max={10} value={pain} onChange={(e) => setPain(e.target.value)} className={inputClass} />
        </Field>
      </div>
      <Field label="Notes">
        <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
      </Field>

      {msg && <p className="text-sm text-emerald-400">{msg}</p>}
      <Button variant="primary" className="w-full" onClick={submit}>Save Test Result</Button>
    </Card>
  );
}
