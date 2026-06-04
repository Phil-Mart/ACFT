import type { MetricEntry, WorkoutLogEntry } from "../types";

// Quote a CSV field, escaping embedded quotes/commas/newlines.
function csvField(value: unknown): string {
  const s = value === undefined || value === null ? "" : String(value);
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers.map(csvField).join(",")];
  for (const row of rows) {
    lines.push(row.map(csvField).join(","));
  }
  return lines.join("\n");
}

export function workoutLogToCsv(log: WorkoutLogEntry[]): string {
  const headers = [
    "Date",
    "Training Week",
    "Day",
    "Workout Type",
    "Exercise",
    "Target",
    "Actual",
    "Completed",
    "RPE",
    "Pain Score",
    "Notes",
  ];
  const rows: unknown[][] = [];
  for (const w of log) {
    if (w.exercises.length === 0) {
      // Still emit a row for skipped / empty sessions.
      rows.push([
        w.date,
        w.trainingWeek,
        w.dayOfWeek,
        w.skipped ? `${w.workoutType} (skipped)` : w.workoutType,
        "",
        "",
        "",
        w.completed ? "yes" : "no",
        w.sessionRpe ?? "",
        w.painScore ?? "",
        w.notes ?? "",
      ]);
      continue;
    }
    for (const ex of w.exercises) {
      rows.push([
        w.date,
        w.trainingWeek,
        w.dayOfWeek,
        w.skipped ? `${w.workoutType} (skipped)` : w.workoutType,
        ex.exerciseName,
        ex.target,
        ex.actual ?? "",
        ex.completed ? "yes" : "no",
        ex.rpe ?? w.sessionRpe ?? "",
        ex.painScore ?? w.painScore ?? "",
        ex.notes ?? w.notes ?? "",
      ]);
    }
  }
  return toCsv(headers, rows);
}

export function metricEntriesToCsv(entries: MetricEntry[]): string {
  const headers = [
    "Date",
    "Metric Type",
    "Value",
    "Unit",
    "Reps",
    "RPE",
    "Pain Score",
    "Notes",
  ];
  const rows = entries.map((e) => [
    e.date,
    e.metricType,
    e.value,
    e.unit,
    e.reps ?? "",
    e.rpe ?? "",
    e.painScore ?? "",
    e.notes ?? "",
  ]);
  return toCsv(headers, rows);
}

// Trigger a browser download for any text payload.
export function downloadFile(filename: string, content: string, mime = "text/plain"): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
