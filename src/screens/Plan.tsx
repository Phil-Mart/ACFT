import { Card, Pill, SectionTitle } from "../components/ui";
import WorkoutCard from "../components/WorkoutCard";
import { useApp, activeTrainingWeek } from "../store";
import {
  DELOAD_GUIDANCE,
  PLAN_BLOCKS,
  getMinimumEffectiveWeek,
  getWeekSchedule,
  isDeloadWeek,
} from "../data/trainingPlan";
import {
  getEightHundredMeterSplit,
  getFourHundredMeterSplit,
  getMilePace,
} from "../utils/trainingTargets";
import { secondsToTimePrecise } from "../utils/time";

export default function Plan() {
  const { data, currentMetrics } = useApp();
  const week = activeTrainingWeek(data.settings);
  const schedule = getWeekSchedule(week, currentMetrics);
  const meWeek = getMinimumEffectiveWeek();
  const goal = data.profile.goals.twoMileSeconds;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-50">The Plan</h1>
        <p className="mt-0.5 text-sm text-slate-400">12-week ACFT progression.</p>
      </div>

      <Card>
        <p className="text-sm text-slate-300">
          This plan answers three questions every day: what do I do today, what did I actually do,
          and am I moving closer to the standard? It cycles strength, running, plank, and push-up
          work across the week and progresses over 12 weeks toward your goals.
        </p>
      </Card>

      {/* Goal pace reference */}
      <Card>
        <SectionTitle>Goal Pace Targets</SectionTitle>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div><div className="text-lg font-bold text-emerald-400">{secondsToTimePrecise(getFourHundredMeterSplit(goal))}</div><div className="text-xs text-slate-400">400m</div></div>
          <div><div className="text-lg font-bold text-emerald-400">{secondsToTimePrecise(getEightHundredMeterSplit(goal))}</div><div className="text-xs text-slate-400">800m</div></div>
          <div><div className="text-lg font-bold text-emerald-400">{secondsToTimePrecise(getMilePace(goal))}</div><div className="text-xs text-slate-400">Mile</div></div>
        </div>
      </Card>

      {/* 12-week blocks */}
      <SectionTitle>Training Blocks</SectionTitle>
      <div className="space-y-3">
        {PLAN_BLOCKS.map((block) => (
          <Card key={block.weeks}>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-100">{block.title}</h3>
              <Pill tone="sky">{block.weeks}</Pill>
            </div>
            <PlanList label="Primary goals" items={block.goals} />
            <PlanList label="Run" items={block.runTargets} />
            <PlanList label="Plank" items={block.plankTargets} />
            <PlanList label="Deadlift" items={block.deadliftTargets} />
          </Card>
        ))}
      </div>

      <Card>
        <SectionTitle>Deload (every 5th week)</SectionTitle>
        <PlanList label="" items={DELOAD_GUIDANCE} />
      </Card>

      {/* Week 12 testing order */}
      <Card>
        <SectionTitle>Week 12 Testing Order</SectionTitle>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-300">
          <li>Deadlift</li>
          <li>Push-ups</li>
          <li>Plank</li>
          <li>Two-mile run</li>
        </ol>
        <p className="mt-2 text-xs text-slate-500">
          Do not test all events hard on the same day unless practicing a full mock test.
        </p>
      </Card>

      {/* Current week schedule preview */}
      <div className="flex items-center justify-between">
        <SectionTitle>Week {week} Schedule</SectionTitle>
        {isDeloadWeek(week) && <Pill tone="amber">Deload</Pill>}
      </div>
      <div className="space-y-3">
        {schedule.map((d) => (
          <WorkoutCard key={d.dayOfWeek} workout={d} metrics={currentMetrics} />
        ))}
      </div>

      {/* Minimum effective week */}
      <SectionTitle>Minimum Effective Week</SectionTitle>
      <Card>
        <p className="mb-3 text-sm text-slate-300">
          If you are busy, injured, or low on recovery, fall back to this. Toggle it on from Settings
          to drive the Today screen.
        </p>
      </Card>
      <div className="space-y-3">
        {meWeek.map((d) => (
          <WorkoutCard key={d.dayOfWeek} workout={d} metrics={currentMetrics} />
        ))}
      </div>
    </div>
  );
}

function PlanList({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="mt-2">
      {label && <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>}
      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-300">
        {items.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </div>
  );
}
