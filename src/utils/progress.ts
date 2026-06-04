import type { MetricType, Metrics } from "../types";
import { initialProfile } from "../data/seedProfile";

export function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

// Higher-is-better metrics: simple ratio of current to goal.
export function progressHigherIsBetter(current: number, goal: number): number {
  if (goal <= 0) return 0;
  return clamp01(current / goal);
}

// Run is lower-is-better: improvement from baseline toward goal.
export function progressLowerIsBetter(
  current: number,
  goal: number,
  baseline: number,
): number {
  const span = baseline - goal;
  if (span <= 0) return current <= goal ? 1 : 0;
  return clamp01((baseline - current) / span);
}

// Fixed run baseline = the seeded starting two-mile time.
export const RUN_BASELINE_SECONDS = initialProfile.currentMetrics.twoMileSeconds;

export interface MetricProgress {
  current: number;
  goal: number;
  gap: number; // absolute, positive = work remaining
  progress: number; // 0..1
}

export function metricProgress(type: MetricType, m: Metrics, goals: Metrics): MetricProgress {
  switch (type) {
    case "pushups":
      return {
        current: m.pushupsMax,
        goal: goals.pushupsMax,
        gap: Math.max(0, goals.pushupsMax - m.pushupsMax),
        progress: progressHigherIsBetter(m.pushupsMax, goals.pushupsMax),
      };
    case "plank":
      return {
        current: m.plankSeconds,
        goal: goals.plankSeconds,
        gap: Math.max(0, goals.plankSeconds - m.plankSeconds),
        progress: progressHigherIsBetter(m.plankSeconds, goals.plankSeconds),
      };
    case "deadlift":
      return {
        current: m.deadliftLb,
        goal: goals.deadliftLb,
        gap: Math.max(0, goals.deadliftLb - m.deadliftLb),
        progress: progressHigherIsBetter(m.deadliftLb, goals.deadliftLb),
      };
    case "twoMileRun":
      return {
        current: m.twoMileSeconds,
        goal: goals.twoMileSeconds,
        gap: Math.max(0, m.twoMileSeconds - goals.twoMileSeconds),
        progress: progressLowerIsBetter(
          m.twoMileSeconds,
          goals.twoMileSeconds,
          RUN_BASELINE_SECONDS,
        ),
      };
  }
}

export function progressPercent(p: number): number {
  return Math.round(clamp01(p) * 100);
}
