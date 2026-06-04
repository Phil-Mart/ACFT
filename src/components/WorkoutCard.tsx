import type { DayWorkout, Metrics } from "../types";
import { Card, Pill } from "./ui";

interface WorkoutCardProps {
  workout: DayWorkout;
  metrics: Metrics;
  highlight?: boolean;
}

// Read-only display of a planned day's workout.
export default function WorkoutCard({ workout, metrics, highlight }: WorkoutCardProps) {
  return (
    <Card className={highlight ? "border-emerald-700" : undefined}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs uppercase tracking-wide text-slate-500">{workout.dayOfWeek}</div>
          <h3 className="text-base font-semibold text-slate-100">{workout.title}</h3>
        </div>
        <Pill tone="sky">{workout.workoutType}</Pill>
      </div>
      <ul className="space-y-2">
        {workout.exercises.map((e, i) => (
          <li key={i} className="border-b border-slate-800 pb-2 last:border-0 last:pb-0">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-medium text-slate-200">{e.name}</span>
              <span className="flex-none text-sm font-semibold text-emerald-300">
                {e.target(metrics)}
              </span>
            </div>
            {e.notes && <p className="mt-0.5 text-xs text-slate-400">{e.notes}</p>}
          </li>
        ))}
      </ul>
    </Card>
  );
}
