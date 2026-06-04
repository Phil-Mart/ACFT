// Date helpers (no external date library needed for the MVP).

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

// Whole-day difference between two ISO dates (b - a), calendar based.
export function differenceInCalendarDays(a: string, b: string): number {
  const da = new Date(a + "T00:00:00");
  const db = new Date(b + "T00:00:00");
  const ms = db.getTime() - da.getTime();
  return Math.floor(ms / 86_400_000);
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function dayNameFromIso(iso: string): string {
  return DAY_NAMES[new Date(iso + "T00:00:00").getDay()];
}

export function dayNameToday(): string {
  return DAY_NAMES[new Date().getDay()];
}

// Clamp the auto-derived training week into the 12-week plan range.
export function trainingWeekFromStart(startDate: string, today = todayIso()): number {
  const diffDays = differenceInCalendarDays(startDate, today);
  const week = Math.floor(diffDays / 7) + 1;
  return Math.min(12, Math.max(1, week));
}

// ISO date for the Monday of the week containing `iso`.
export function startOfWeekIso(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  const day = d.getDay(); // 0 Sun .. 6 Sat
  const diff = day === 0 ? -6 : 1 - day; // shift back to Monday
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

export function formatHumanDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
