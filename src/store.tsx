import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type {
  AppData,
  MetricEntry,
  Metrics,
  Profile,
  Settings,
  WorkoutLogEntry,
} from "./types";
import { createSeedData } from "./data/seedProfile";
import { loadData, saveData } from "./utils/storage";
import { deriveCurrentMetrics } from "./utils/metrics";
import { trainingWeekFromStart } from "./utils/date";

interface AppStore {
  data: AppData;
  // Effective current-best metrics (derived from test entries when present).
  currentMetrics: Metrics;
  setProfile: (p: Profile) => void;
  setSettings: (s: Settings) => void;
  addWorkout: (w: WorkoutLogEntry) => void;
  updateWorkout: (w: WorkoutLogEntry) => void;
  deleteWorkout: (id: string) => void;
  addMetricEntry: (m: MetricEntry) => void;
  updateMetricEntry: (m: MetricEntry) => void;
  deleteMetricEntry: (id: string) => void;
  replaceAll: (d: AppData) => void;
  resetAll: () => void;
}

const Ctx = createContext<AppStore | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData());

  // Persist on every change.
  useEffect(() => {
    saveData(data);
  }, [data]);

  const setProfile = useCallback((profile: Profile) => {
    setData((d) => ({ ...d, profile }));
  }, []);

  const setSettings = useCallback((settings: Settings) => {
    setData((d) => ({ ...d, settings }));
  }, []);

  const addWorkout = useCallback((w: WorkoutLogEntry) => {
    setData((d) => ({ ...d, workoutLog: [w, ...d.workoutLog] }));
  }, []);

  const updateWorkout = useCallback((w: WorkoutLogEntry) => {
    setData((d) => ({
      ...d,
      workoutLog: d.workoutLog.map((x) => (x.id === w.id ? w : x)),
    }));
  }, []);

  const deleteWorkout = useCallback((id: string) => {
    setData((d) => ({ ...d, workoutLog: d.workoutLog.filter((x) => x.id !== id) }));
  }, []);

  const addMetricEntry = useCallback((m: MetricEntry) => {
    setData((d) => ({ ...d, metricEntries: [m, ...d.metricEntries] }));
  }, []);

  const updateMetricEntry = useCallback((m: MetricEntry) => {
    setData((d) => ({
      ...d,
      metricEntries: d.metricEntries.map((x) => (x.id === m.id ? m : x)),
    }));
  }, []);

  const deleteMetricEntry = useCallback((id: string) => {
    setData((d) => ({ ...d, metricEntries: d.metricEntries.filter((x) => x.id !== id) }));
  }, []);

  const replaceAll = useCallback((d: AppData) => setData(d), []);
  const resetAll = useCallback(() => setData(createSeedData()), []);

  // Current-best metrics combine edited profile baselines with test entries.
  const currentMetrics = useMemo(
    () => deriveCurrentMetrics(data.profile.currentMetrics, data.metricEntries),
    [data.profile.currentMetrics, data.metricEntries],
  );

  const value: AppStore = {
    data,
    currentMetrics,
    setProfile,
    setSettings,
    addWorkout,
    updateWorkout,
    deleteWorkout,
    addMetricEntry,
    updateMetricEntry,
    deleteMetricEntry,
    replaceAll,
    resetAll,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppStore {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

// Resolve the active training week from settings (auto or manual).
export function activeTrainingWeek(settings: Settings): number {
  if (settings.autoWeek) {
    return trainingWeekFromStart(settings.trainingStartDate);
  }
  return Math.min(12, Math.max(1, settings.currentWeek));
}
