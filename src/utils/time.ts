// Time / duration formatting helpers.

// Format seconds as "M:SS" (e.g. 1125 -> "18:45"). Floors fractional
// seconds so paces display like a stopwatch (562.5s -> "9:22").
export function secondsToTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// Format seconds allowing tenths for splits (e.g. 112.5 -> "1:52.5").
export function secondsToTimePrecise(seconds: number): string {
  const safe = Math.max(0, seconds);
  const m = Math.floor(safe / 60);
  const s = safe - m * 60;
  const sStr = Number.isInteger(s)
    ? s.toString().padStart(2, "0")
    : s.toFixed(1).padStart(4, "0");
  return `${m}:${sStr}`;
}

export function timeToSeconds(minutes: number, seconds: number): number {
  return minutes * 60 + seconds;
}

// Split a second count into { minutes, seconds } for form inputs.
export function splitTime(totalSeconds: number): { minutes: number; seconds: number } {
  const safe = Math.max(0, Math.round(totalSeconds));
  return { minutes: Math.floor(safe / 60), seconds: safe % 60 };
}
