import type { WorkoutLogEntry } from "../types";
import { isDeloadWeek } from "../data/trainingPlan";
import { startOfWeekIso, todayIso } from "./date";

export type Severity = "warn" | "info";

export interface CoachingAlert {
  id: string;
  severity: Severity;
  message: string;
}

export const PAIN_THRESHOLD = 5;
export const HIGH_RPE = 9;

// Pain rule: any recent session/exercise with pain >= 5.
export function painAlert(log: WorkoutLogEntry[]): CoachingAlert | null {
  const recent = log.slice(0, 3);
  const high = recent.some(
    (w) =>
      (w.painScore ?? 0) >= PAIN_THRESHOLD ||
      w.exercises.some((e) => (e.painScore ?? 0) >= PAIN_THRESHOLD),
  );
  if (!high) return null;
  return {
    id: "pain",
    severity: "warn",
    message:
      "Pain score is high. Reduce volume, avoid max testing, and choose lower-impact work today.",
  };
}

// RPE rule: two completed sessions in a row with session RPE >= 9.
export function rpeAlert(log: WorkoutLogEntry[]): CoachingAlert | null {
  const completed = log
    .filter((w) => w.completed && typeof w.sessionRpe === "number")
    .sort((a, b) => b.date.localeCompare(a.date));
  if (completed.length < 2) return null;
  if ((completed[0].sessionRpe ?? 0) >= HIGH_RPE && (completed[1].sessionRpe ?? 0) >= HIGH_RPE) {
    return {
      id: "rpe",
      severity: "warn",
      message:
        "Two very hard sessions in a row. Consider reducing tomorrow's intensity or taking a recovery day.",
    };
  }
  return null;
}

export interface WeeklyCompliance {
  planned: number;
  completed: number;
  skipped: number;
  missed: number;
  percent: number;
}

// Planned = 6 training days/week (Sunday is rest).
export const PLANNED_SESSIONS_PER_WEEK = 6;

export function weeklyCompliance(log: WorkoutLogEntry[], today = todayIso()): WeeklyCompliance {
  const weekStart = startOfWeekIso(today);
  const thisWeek = log.filter((w) => startOfWeekIso(w.date) === weekStart);
  const completed = thisWeek.filter((w) => w.completed && !w.skipped).length;
  const skipped = thisWeek.filter((w) => w.skipped).length;
  const missed = Math.max(0, PLANNED_SESSIONS_PER_WEEK - completed - skipped);
  const percent = Math.round((completed / PLANNED_SESSIONS_PER_WEEK) * 100);
  return { planned: PLANNED_SESSIONS_PER_WEEK, completed, skipped, missed, percent };
}

// Missed-session rule, based on skips logged this week.
export function missedAlert(log: WorkoutLogEntry[], today = todayIso()): CoachingAlert | null {
  const weekStart = startOfWeekIso(today);
  const skipped = log.filter((w) => w.skipped && startOfWeekIso(w.date) === weekStart).length;
  if (skipped >= 3) {
    return {
      id: "missed-many",
      severity: "warn",
      message:
        "This week is trending low on consistency. Reduce the plan to the minimum effective version: 2 runs, 1 deadlift day, 3 plank exposures, and 3 push-up exposures.",
    };
  }
  if (skipped >= 1) {
    return {
      id: "missed-one",
      severity: "info",
      message: "One missed session is not a failure. Continue with the next scheduled day.",
    };
  }
  return null;
}

// Deload notice for every 5th week.
export function deloadAlert(trainingWeek: number): CoachingAlert | null {
  if (!isDeloadWeek(trainingWeek)) return null;
  return {
    id: "deload",
    severity: "info",
    message:
      "Deload week: reduce push-up volume 35-50%, run volume 25-40%, deadlift loads 10-15%. Keep plank practice but ease max-effort holds.",
  };
}

export function gatherAlerts(log: WorkoutLogEntry[], trainingWeek: number): CoachingAlert[] {
  const alerts: (CoachingAlert | null)[] = [
    painAlert(log),
    rpeAlert(log),
    missedAlert(log),
    deloadAlert(trainingWeek),
  ];
  return alerts.filter((a): a is CoachingAlert => a !== null);
}
