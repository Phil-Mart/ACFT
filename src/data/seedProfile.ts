import type { AppData, Profile, Settings } from "../types";

export const initialProfile: Profile = {
  name: "Phil",
  ageBracket: "37-41",
  bodyWeightLb: 185,
  currentMetrics: {
    pushupsMax: 38,
    plankSeconds: 95,
    twoMileSeconds: 1125, // 18:45
    deadliftLb: 300,
  },
  goals: {
    pushupsMax: 60,
    plankSeconds: 225, // 3:45
    twoMileSeconds: 900, // 15:00
    deadliftLb: 320,
  },
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export const initialSettings: Settings = {
  trainingStartDate: todayIso(),
  currentWeek: 1,
  autoWeek: false,
  distanceUnit: "mi",
  minimumEffectiveMode: false,
};

export const DATA_VERSION = 1;

export function createSeedData(): AppData {
  return {
    version: DATA_VERSION,
    // Deep clone so live state never mutates the seed constants.
    profile: structuredClone(initialProfile),
    settings: { ...initialSettings, trainingStartDate: todayIso() },
    workoutLog: [],
    metricEntries: [],
  };
}
