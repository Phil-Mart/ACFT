// Adaptive training targets derived from current best metrics.

export interface Range {
  min: number;
  max: number;
}

export interface PushupTargets {
  easy: Range;
  volume: Range;
  hard: Range;
}

export function getPushupTargets(max: number): PushupTargets {
  return {
    easy: { min: Math.round(max * 0.4), max: Math.round(max * 0.5) },
    volume: { min: Math.round(max * 0.55), max: Math.round(max * 0.7) },
    hard: { min: Math.round(max * 0.75), max: Math.round(max * 0.85) },
  };
}

export interface PlankTargets {
  easyHoldSeconds: number;
  moderateHoldSeconds: number;
  hardHoldSeconds: number;
}

export function getPlankTargets(maxSeconds: number): PlankTargets {
  return {
    easyHoldSeconds: Math.round(maxSeconds * 0.5),
    moderateHoldSeconds: Math.round(maxSeconds * 0.6),
    hardHoldSeconds: Math.round(maxSeconds * 0.7),
  };
}

// Pace / split helpers (seconds in, seconds out).
export function getMilePace(twoMileSeconds: number): number {
  return twoMileSeconds / 2;
}

export function getFourHundredMeterSplit(twoMileSeconds: number): number {
  return twoMileSeconds / 8;
}

export function getEightHundredMeterSplit(twoMileSeconds: number): number {
  return twoMileSeconds / 4;
}

export interface DeadliftTargets {
  heavyTripleLow: number;
  heavyTripleHigh: number;
  volumeLow: number;
  volumeHigh: number;
  backoffLow: number;
  backoffHigh: number;
}

// Round to nearest 5 lb to match available plates.
function round5(n: number): number {
  return Math.round(n / 5) * 5;
}

export function getDeadliftTargets(currentDeadlift: number): DeadliftTargets {
  return {
    heavyTripleLow: round5(currentDeadlift * 0.9),
    heavyTripleHigh: round5(currentDeadlift * 0.95),
    volumeLow: round5(currentDeadlift * 0.7),
    volumeHigh: round5(currentDeadlift * 0.8),
    backoffLow: round5(currentDeadlift * 0.8),
    backoffHigh: round5(currentDeadlift * 0.9),
  };
}
