import MetricCard from "../components/MetricCard";
import { Card } from "../components/ui";
import AlertBanner from "../components/AlertBanner";
import ProgressBar from "../components/ProgressBar";
import { useApp, activeTrainingWeek } from "../store";
import { metricProgress, progressPercent } from "../utils/progress";
import { getDeadliftTargets, getMilePace, getPlankTargets, getPushupTargets } from "../utils/trainingTargets";
import { secondsToTime } from "../utils/time";
import { lastEntry } from "../utils/metrics";
import { formatHumanDate } from "../utils/date";
import { gatherAlerts, weeklyCompliance } from "../utils/coaching";

export default function Dashboard() {
  const { data, currentMetrics } = useApp();
  const goals = data.profile.goals;
  const week = activeTrainingWeek(data.settings);

  const pushP = metricProgress("pushups", currentMetrics, goals);
  const plankP = metricProgress("plank", currentMetrics, goals);
  const runP = metricProgress("twoMileRun", currentMetrics, goals);
  const dlP = metricProgress("deadlift", currentMetrics, goals);

  const pu = getPushupTargets(currentMetrics.pushupsMax);
  const pl = getPlankTargets(currentMetrics.plankSeconds);
  const dl = getDeadliftTargets(currentMetrics.deadliftLb);

  const lastPush = lastEntry(data.metricEntries, "pushups");
  const lastRun = lastEntry(data.metricEntries, "twoMileRun");

  const compliance = weeklyCompliance(data.workoutLog);
  const alerts = gatherAlerts(data.workoutLog, week);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-50">Hi {data.profile.name} 👋</h1>
        <p className="mt-0.5 text-sm text-slate-400">
          Training week {week} of 12 · age {data.profile.ageBracket}
        </p>
      </div>

      {alerts.map((a) => (
        <AlertBanner key={a.id} alert={a} />
      ))}

      <MetricCard
        title="Push-ups"
        icon="💪"
        progress={pushP.progress}
        rows={[
          { label: "Current max", value: `${pushP.current} reps` },
          { label: "Goal", value: `${pushP.goal} reps` },
          { label: "To goal", value: `${pushP.gap} reps` },
          { label: "Last test", value: lastPush ? formatHumanDate(lastPush.date) : "—" },
        ]}
        footer={
          <div className="space-y-1">
            <div className="flex justify-between"><span className="text-slate-400">Easy set</span><span>{pu.easy.min}-{pu.easy.max} reps</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Volume set</span><span>{pu.volume.min}-{pu.volume.max} reps</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Hard set</span><span>{pu.hard.min}-{pu.hard.max} reps</span></div>
          </div>
        }
      />

      <MetricCard
        title="Plank"
        icon="🧘"
        progress={plankP.progress}
        rows={[
          { label: "Current hold", value: secondsToTime(plankP.current) },
          { label: "Goal hold", value: secondsToTime(plankP.goal) },
          { label: "To goal", value: secondsToTime(plankP.gap) },
          { label: "Progress", value: `${progressPercent(plankP.progress)}%` },
        ]}
        footer={
          <div className="flex justify-between">
            <span className="text-slate-400">Training holds</span>
            <span>{pl.easyHoldSeconds}-{pl.hardHoldSeconds}s</span>
          </div>
        }
      />

      <MetricCard
        title="Two-Mile Run"
        icon="🏃"
        progress={runP.progress}
        rows={[
          { label: "Current time", value: secondsToTime(runP.current) },
          { label: "Goal time", value: secondsToTime(runP.goal) },
          { label: "Current pace", value: `${secondsToTime(getMilePace(runP.current))}/mi` },
          { label: "Goal pace", value: `${secondsToTime(getMilePace(runP.goal))}/mi` },
          { label: "To goal", value: secondsToTime(runP.gap) },
          { label: "Last test", value: lastRun ? formatHumanDate(lastRun.date) : "—" },
        ]}
      />

      <MetricCard
        title="Deadlift"
        icon="🏋️"
        progress={dlP.progress}
        rows={[
          { label: "Current", value: `${dlP.current} lb` },
          { label: "Goal", value: `${dlP.goal} lb` },
          { label: "Remaining", value: `${dlP.gap} lb` },
          { label: "Progress", value: `${progressPercent(dlP.progress)}%` },
        ]}
        footer={
          <div className="flex justify-between">
            <span className="text-slate-400">Next heavy triple</span>
            <span>{dl.heavyTripleLow}-{dl.heavyTripleHigh} lb</span>
          </div>
        }
      />

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-100">Weekly Compliance</h3>
          <span className="text-sm font-bold text-emerald-400">{compliance.percent}%</span>
        </div>
        <ProgressBar value={compliance.completed / compliance.planned} className="mb-3" />
        <div className="grid grid-cols-4 gap-2 text-center">
          <div><div className="text-lg font-bold text-slate-100">{compliance.planned}</div><div className="text-xs text-slate-400">Planned</div></div>
          <div><div className="text-lg font-bold text-emerald-400">{compliance.completed}</div><div className="text-xs text-slate-400">Done</div></div>
          <div><div className="text-lg font-bold text-amber-400">{compliance.missed}</div><div className="text-xs text-slate-400">Missed</div></div>
          <div><div className="text-lg font-bold text-sky-400">{week}</div><div className="text-xs text-slate-400">Week</div></div>
        </div>
      </Card>
    </div>
  );
}
