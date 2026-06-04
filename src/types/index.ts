// Core domain types for the ACFT Performance Tracker.

export type MetricType = "pushups" | "plank" | "twoMileRun" | "deadlift";

export type MetricUnit = "reps" | "seconds" | "lb";

export type AgeBracket = "17-21" | "22-26" | "27-31" | "32-36" | "37-41" | "42-46" | "47-51" | "52+";

export type DistanceUnit = "mi" | "km";

export interface Metrics {
  pushupsMax: number;
  plankSeconds: number;
  twoMileSeconds: number;
  deadliftLb: number;
}

export interface Profile {
  name: string;
  ageBracket: AgeBracket;
  bodyWeightLb: number;
  currentMetrics: Metrics;
  goals: Metrics;
}

export interface Settings {
  trainingStartDate: string; // ISO date (yyyy-mm-dd)
  currentWeek: number; // 1-12 manual override
  autoWeek: boolean; // derive week from start date when true
  distanceUnit: DistanceUnit;
  minimumEffectiveMode: boolean;
}

// A formal test result entry.
export interface MetricEntry {
  id: string;
  date: string; // ISO date
  metricType: MetricType;
  value: number; // reps | seconds | lb
  unit: MetricUnit;
  reps?: number; // deadlift reps
  rpe?: number;
  painScore?: number;
  notes?: string;
}

// A single exercise within a logged workout.
export interface ExerciseLogEntry {
  id: string;
  exerciseName: string;
  target: string;
  actual?: string;
  completed: boolean;
  rpe?: number;
  painScore?: number;
  notes?: string;
}

// A completed (or skipped) training session.
export interface WorkoutLogEntry {
  id: string;
  date: string; // ISO date
  trainingWeek: number;
  dayOfWeek: string;
  workoutType: string;
  completed: boolean;
  skipped: boolean;
  exercises: ExerciseLogEntry[];
  notes?: string;
  sessionRpe?: number;
  painScore?: number;
}

// The full persisted application state.
export interface AppData {
  version: number;
  profile: Profile;
  settings: Settings;
  workoutLog: WorkoutLogEntry[];
  metricEntries: MetricEntry[];
}

// A single prescribed exercise in the static weekly plan.
export interface PlanExercise {
  name: string;
  // Receives current metrics so reps/holds adapt to the user.
  target: (m: Metrics) => string;
  notes?: string;
  // Which metric this exercise primarily trains (used for log filtering).
  metric?: MetricType;
}

export interface DayWorkout {
  dayOfWeek: string; // "Monday" ...
  workoutType: string; // short label
  title: string;
  exercises: PlanExercise[];
}
