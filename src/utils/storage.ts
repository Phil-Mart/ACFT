import type { AppData, Profile, Settings } from "../types";
import { createSeedData, DATA_VERSION, initialProfile, initialSettings } from "../data/seedProfile";

const STORAGE_KEY = "acft-tracker-data-v1";

// Merge persisted data over seed defaults so new fields never read undefined.
function hydrate(raw: Partial<AppData> | null): AppData {
  const seed = createSeedData();
  if (!raw) return seed;
  const profile: Profile = {
    ...initialProfile,
    ...raw.profile,
    currentMetrics: { ...initialProfile.currentMetrics, ...raw.profile?.currentMetrics },
    goals: { ...initialProfile.goals, ...raw.profile?.goals },
  };
  const settings: Settings = { ...initialSettings, ...raw.settings };
  return {
    version: DATA_VERSION,
    profile,
    settings,
    workoutLog: Array.isArray(raw.workoutLog) ? raw.workoutLog : [],
    metricEntries: Array.isArray(raw.metricEntries) ? raw.metricEntries : [],
  };
}

export function loadData(): AppData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return createSeedData();
    return hydrate(JSON.parse(stored) as Partial<AppData>);
  } catch (err) {
    console.error("Failed to load data, using seed:", err);
    return createSeedData();
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error("Failed to save data:", err);
  }
}

export function clearData(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// Validate + hydrate an imported JSON blob.
export function parseImport(json: string): AppData {
  const parsed = JSON.parse(json) as Partial<AppData>;
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Invalid data file");
  }
  return hydrate(parsed);
}

export function exportJson(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

// Generate a reasonably unique id without extra deps.
export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
