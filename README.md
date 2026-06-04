# ACFT Performance Tracker

Mobile-first, local-first web app to follow a 12-week ACFT-style training plan and track
progress on four metrics: **push-ups, plank, two-mile run, deadlift**.

No backend. All data lives in `localStorage`. Built for opening on an iPhone before, during,
or after training.

## Stack

React · TypeScript · Vite · Tailwind CSS v4 · Recharts · PWA-installable

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build to dist/
npm run preview  # serve the production build
```

## Screens

- **Dashboard** — push-up / plank / run / deadlift cards with progress, plus weekly compliance.
- **Today** — the day's workout, adaptive targets from current metrics, per-exercise logging
  (complete, actual, RPE, pain), Complete / Skip buttons. Honors Minimum Effective Week mode.
- **Log** — past sessions; filter by date / metric / status; edit, delete, export CSV/JSON.
- **Metrics** — log formal test results; current/best/goal/gap/% + trend chart per metric.
- **Plan** — 12-week blocks, goal pace targets, week schedule preview, Minimum Effective Week.
- **Settings** — profile, goals, training start/week, units, data reset, JSON import/export.

## Key behaviors

- Current-best metrics are derived from logged tests (push-ups: max reps, plank: longest hold,
  run: fastest time, deadlift: heaviest >=3-rep), falling back to the seeded profile.
- Training targets recompute from current metrics (push-up easy/volume/hard, plank holds,
  deadlift triples/volume, run splits).
- Coaching alerts: high pain (>=5), two high-RPE (>=9) sessions in a row, missed-session and
  deload-week guidance.
- Run progress is improvement-from-baseline toward goal (lower is better); others are
  current/goal.

## Save to iPhone home screen

Open in Safari -> Share -> **Add to Home Screen**. Runs standalone via the web manifest.
