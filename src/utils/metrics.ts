import type { Metrics, MetricEntry, MetricType } from "../types";

// Derive current-best metrics from test entries, falling back to the
// seeded/edited profile values when no entries exist for a metric.
//  - Push-ups: highest reps
//  - Plank: longest seconds
//  - Deadlift: highest weight (prefer >=3 reps, else best logged)
//  - Two-mile run: lowest seconds
export function deriveCurrentMetrics(seed: Metrics, entries: MetricEntry[]): Metrics {
  const result: Metrics = { ...seed };

  const pushups = entries.filter((e) => e.metricType === "pushups");
  if (pushups.length) result.pushupsMax = Math.max(...pushups.map((e) => e.value));

  const planks = entries.filter((e) => e.metricType === "plank");
  if (planks.length) result.plankSeconds = Math.max(...planks.map((e) => e.value));

  const runs = entries.filter((e) => e.metricType === "twoMileRun");
  if (runs.length) result.twoMileSeconds = Math.min(...runs.map((e) => e.value));

  const deadlifts = entries.filter((e) => e.metricType === "deadlift");
  if (deadlifts.length) {
    const triples = deadlifts.filter((e) => (e.reps ?? 0) >= 3);
    const pool = triples.length ? triples : deadlifts;
    result.deadliftLb = Math.max(...pool.map((e) => e.value));
  }

  return result;
}

export const METRIC_LABELS: Record<MetricType, string> = {
  pushups: "Push-ups",
  plank: "Plank",
  twoMileRun: "Two-Mile Run",
  deadlift: "Deadlift",
};

export const METRIC_UNITS: Record<MetricType, "reps" | "seconds" | "lb"> = {
  pushups: "reps",
  plank: "seconds",
  twoMileRun: "seconds",
  deadlift: "lb",
};

// Most recent test entry for a metric (by date, then insertion order).
export function lastEntry(entries: MetricEntry[], type: MetricType): MetricEntry | undefined {
  const filtered = entries
    .filter((e) => e.metricType === type)
    .sort((a, b) => a.date.localeCompare(b.date));
  return filtered[filtered.length - 1];
}

// Best (current-best) test entry for a metric.
export function bestEntry(entries: MetricEntry[], type: MetricType): MetricEntry | undefined {
  const filtered = entries.filter((e) => e.metricType === type);
  if (!filtered.length) return undefined;
  if (type === "twoMileRun") {
    return filtered.reduce((a, b) => (b.value < a.value ? b : a));
  }
  return filtered.reduce((a, b) => (b.value > a.value ? b : a));
}

// Time-ordered series for charting a metric.
export function metricSeries(entries: MetricEntry[], type: MetricType): MetricEntry[] {
  return entries
    .filter((e) => e.metricType === type)
    .sort((a, b) => a.date.localeCompare(b.date));
}
