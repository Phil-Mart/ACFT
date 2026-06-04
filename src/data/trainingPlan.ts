import type { DayWorkout, Metrics, PlanExercise } from "../types";
import { getDeadliftTargets, getPlankTargets, getPushupTargets } from "../utils/trainingTargets";
import { secondsToTime } from "../utils/time";

export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export function isOddWeek(trainingWeek: number): boolean {
  return trainingWeek % 2 === 1;
}

// Deload weeks (every 5th) recommend reduced volume.
export function isDeloadWeek(trainingWeek: number): boolean {
  return trainingWeek % 5 === 0;
}

// ---- Static (non-adaptive) exercises ---------------------------------------

const ex = (name: string, target: string, notes?: string, metric?: PlanExercise["metric"]): PlanExercise => ({
  name,
  target: () => target,
  notes,
  metric,
});

// ---- Weekly schedule -------------------------------------------------------

function monday(): DayWorkout {
  return {
    dayOfWeek: "Monday",
    workoutType: "Heavy Strength + Push-up Volume",
    title: "Heavy Strength + Push-up Volume",
    exercises: [
      {
        name: "Hex-bar deadlift",
        metric: "deadlift",
        notes: "Top triple at RPE 7-8, then 3 back-off triples.",
        target: (m) => {
          const d = getDeadliftTargets(m.deadliftLb);
          return `Top triple @ ${d.heavyTripleLow}-${d.heavyTripleHigh} lb, then 3 × 3 @ ${d.backoffLow}-${d.backoffHigh} lb`;
        },
      },
      ex("Romanian deadlift", "3 × 6-8", "Controlled, hips back, no rounding.", "deadlift"),
      {
        name: "Push-ups",
        metric: "pushups",
        notes: "Volume sets based on current max. Stop 2-3 reps short of failure.",
        target: (m) => {
          const p = getPushupTargets(m.pushupsMax);
          return `6-8 × ${p.volume.min}-${p.volume.max}`;
        },
      },
      ex("One-arm row", "4 × 10-12 / side", "Full stretch and squeeze."),
      {
        name: "Plank",
        metric: "plank",
        notes: "Holds based on current max. Brace hard, neutral spine.",
        target: (m) => {
          const pl = getPlankTargets(m.plankSeconds);
          return `5 × ${pl.easyHoldSeconds}-${pl.moderateHoldSeconds}s`;
        },
      },
    ],
  };
}

function tuesday(): DayWorkout {
  return {
    dayOfWeek: "Tuesday",
    workoutType: "Easy Run + Core",
    title: "Easy Run + Core",
    exercises: [
      ex("Easy run", "30-40 min", "Conversational pace, nose-breathing.", "twoMileRun"),
      ex("Strides (optional)", "4 × 15s", "Relaxed acceleration, full recovery.", "twoMileRun"),
      ex("Side plank", "3 × 30-60s / side", "Stack hips, straight line.", "plank"),
      ex("Dead bug", "3 × 10 / side", "Ribs down, low back flat."),
    ],
  };
}

function wednesday(m: Metrics): DayWorkout {
  const split400 = secondsToTime(m.twoMileSeconds / 8);
  const goalNote = "Run 400s near goal-pace effort; full or near-full recovery.";
  return {
    dayOfWeek: "Wednesday",
    workoutType: "Intervals + Upper Body",
    title: "Intervals + Upper Body",
    exercises: [
      ex("Warm-up jog", "10 min", "Build to easy effort, add drills."),
      {
        name: "Intervals 400m",
        metric: "twoMileRun",
        notes: `${goalNote} Current 2-mile pace 400 split ≈ ${split400}.`,
        target: () => "6-8 × 400m",
      },
      ex("Cooldown jog", "10 min", "Very easy, flush the legs."),
      ex("DB/KB floor press", "4 × 8-12", "Press strength carryover to push-ups.", "pushups"),
      ex("Rear delt raise", "3 × 15-20", "Light, strict, posture work."),
      {
        name: "Hardstyle plank",
        metric: "plank",
        notes: "Max-tension short holds.",
        target: () => "8 × 10-20s",
      },
    ],
  };
}

function thursday(): DayWorkout {
  return {
    dayOfWeek: "Thursday",
    workoutType: "Deadlift Volume + Legs",
    title: "Deadlift Volume + Legs",
    exercises: [
      {
        name: "Hex-bar deadlift",
        metric: "deadlift",
        notes: "Volume work at 70-80%. Crisp, fast reps.",
        target: (m) => {
          const d = getDeadliftTargets(m.deadliftLb);
          return `5 × 3 @ ${d.volumeLow}-${d.volumeHigh} lb`;
        },
      },
      ex("Goblet squat", "3 × 10-12", "Upright torso, full depth."),
      ex("Reverse lunge", "3 × 8 / side", "Control the descent."),
      ex("Farmer carry", "4 × 45-60s", "Heavy, tall posture, grip work."),
      {
        name: "Easy push-up mini-sets",
        metric: "pushups",
        notes: "Submaximal volume based on current max.",
        target: (m) => {
          const p = getPushupTargets(m.pushupsMax);
          return `3 × ${p.easy.min}-${p.easy.max}`;
        },
      },
    ],
  };
}

function friday(): DayWorkout {
  return {
    dayOfWeek: "Friday",
    workoutType: "Easy Run + Push-up Practice",
    title: "Easy Run + Push-up Practice",
    exercises: [
      ex("Easy run", "25-35 min", "Keep it truly easy.", "twoMileRun"),
      ex("Strides", "4-6 × 15-20s", "Smooth turnover.", "twoMileRun"),
      {
        name: "Push-ups",
        metric: "pushups",
        notes: "3-5 easy submaximal sets, perfect form.",
        target: (m) => {
          const p = getPushupTargets(m.pushupsMax);
          return `3-5 × ${p.easy.min}-${p.easy.max}`;
        },
      },
      {
        name: "Plank",
        metric: "plank",
        notes: "Longer practice holds.",
        target: () => "3 × 60-75s",
      },
    ],
  };
}

function saturday(trainingWeek: number): DayWorkout {
  if (isOddWeek(trainingWeek)) {
    return {
      dayOfWeek: "Saturday",
      workoutType: "Tempo",
      title: "Tempo Day (odd week)",
      exercises: [
        ex("Warm-up", "10 min", "Easy jog into the tempo."),
        ex("Tempo", "2-3 × 8 min", "Comfortably hard, controlled breathing.", "twoMileRun"),
        ex("Cooldown", "10 min", "Easy jog."),
        ex("Hollow hold", "3 × 20-40s", "Low back pinned to floor."),
        ex("Side plank", "3 × 45s / side", "Solid line, hips high.", "plank"),
      ],
    };
  }
  return {
    dayOfWeek: "Saturday",
    workoutType: "Long Run",
    title: "Longer Easy Run (even week)",
    exercises: [
      ex("Easy run", "40-60 min", "Aerobic base, easy effort.", "twoMileRun"),
      ex("Hollow hold", "3 × 20-40s", "Low back pinned to floor."),
      ex("Side plank", "3 × 45s / side", "Solid line, hips high.", "plank"),
    ],
  };
}

function sunday(): DayWorkout {
  return {
    dayOfWeek: "Sunday",
    workoutType: "Rest",
    title: "Full Rest",
    exercises: [
      ex("Full rest", "—", "Recovery is training too."),
      ex("Optional walk", "20-40 min", "Easy movement if you want it."),
      ex("Optional mobility", "10-15 min", "Hips, ankles, t-spine."),
    ],
  };
}

// Minimum Effective Week: a simplified fallback when busy / low recovery.
export function getMinimumEffectiveWeek(): DayWorkout[] {
  return [
    {
      dayOfWeek: "Run 1",
      workoutType: "Interval or Tempo",
      title: "Hard Run",
      exercises: [
        ex("Intervals or tempo", "6 × 400m or 2 × 8 min", "One quality run.", "twoMileRun"),
      ],
    },
    {
      dayOfWeek: "Run 2",
      workoutType: "Easy Run",
      title: "Easy Run",
      exercises: [ex("Easy run", "25-40 min", "Keep it easy.", "twoMileRun")],
    },
    {
      dayOfWeek: "Deadlift",
      workoutType: "Strength",
      title: "Deadlift Day",
      exercises: [
        {
          name: "Hex-bar deadlift",
          metric: "deadlift",
          notes: "Heavy triple + 2 back-off sets.",
          target: (m) => {
            const d = getDeadliftTargets(m.deadliftLb);
            return `Triple @ ${d.heavyTripleLow}-${d.heavyTripleHigh} lb + 2 × 3 @ ${d.backoffLow}-${d.backoffHigh} lb`;
          },
        },
      ],
    },
    {
      dayOfWeek: "Planks",
      workoutType: "Core (3 exposures)",
      title: "3 Plank Sessions",
      exercises: [
        {
          name: "Plank holds",
          metric: "plank",
          notes: "Spread across the week.",
          target: (m) => {
            const pl = getPlankTargets(m.plankSeconds);
            return `3-5 × ${pl.easyHoldSeconds}-${pl.moderateHoldSeconds}s`;
          },
        },
      ],
    },
    {
      dayOfWeek: "Push-ups",
      workoutType: "Push (3 exposures)",
      title: "3 Push-up Sessions",
      exercises: [
        {
          name: "Push-up sets",
          metric: "pushups",
          notes: "Spread across the week, submaximal.",
          target: (m) => {
            const p = getPushupTargets(m.pushupsMax);
            return `3-5 × ${p.easy.min}-${p.easy.max}`;
          },
        },
      ],
    },
  ];
}

// Full schedule for a given training week.
export function getWeekSchedule(trainingWeek: number, metrics: Metrics): DayWorkout[] {
  return [
    monday(),
    tuesday(),
    wednesday(metrics),
    thursday(),
    friday(),
    saturday(trainingWeek),
    sunday(),
  ];
}

export function getDayWorkout(
  dayName: string,
  trainingWeek: number,
  metrics: Metrics,
): DayWorkout {
  const schedule = getWeekSchedule(trainingWeek, metrics);
  return schedule.find((d) => d.dayOfWeek === dayName) ?? schedule[0];
}

// ---- 12-week plan blocks (for the Plan screen) -----------------------------

export interface PlanBlock {
  title: string;
  weeks: string;
  goals: string[];
  runTargets: string[];
  plankTargets: string[];
  deadliftTargets: string[];
}

export const PLAN_BLOCKS: PlanBlock[] = [
  {
    title: "Base and Mechanics",
    weeks: "Weeks 1-4",
    goals: [
      "Build run consistency",
      "Build push-up volume",
      "Build plank frequency",
      "Train deadlift without grinding",
    ],
    runTargets: [
      "Easy run: 30-40 min",
      "Intervals: 6-8 × 400m at 2:05-2:15",
      "Long/easy run: 35-45 min",
    ],
    plankTargets: ["5 × 45-60s", "Side plank 3 × 30-45s"],
    deadliftTargets: ["Heavy top triple at RPE 7-8", "Volume day 5 × 3 at 70-75%"],
  },
  {
    title: "Build and Intensify",
    weeks: "Weeks 5-8",
    goals: [
      "More tempo running",
      "More goal-pace exposure",
      "Longer plank holds",
      "Deadlift approaches 310-320",
    ],
    runTargets: [
      "Easy run: 35-45 min",
      "Intervals: 8 × 400m or 5 × 600m",
      "Tempo: 2-3 × 8 min",
      "Longer run: 45-55 min",
    ],
    plankTargets: ["4 × 75s", "3 × 90s", "Side plank 3 × 45-60s"],
    deadliftTargets: ["Heavy triples in 300-315 range as tolerated", "Volume day 5 × 3 at 75-80%"],
  },
  {
    title: "Specificity",
    weeks: "Weeks 9-11",
    goals: [
      "Practice race-specific pace",
      "Reach plank goal territory",
      "Peak deadlift toward 320",
      "Maintain push-up volume",
    ],
    runTargets: [
      "4 × 800m at 3:45-4:00",
      "1 mile at 7:45-8:00 plus 4 × 400m",
      "Easy runs reduced slightly to avoid fatigue",
    ],
    plankTargets: ["Long hold at 2:30-3:15", "Back-off holds at 75-90s"],
    deadliftTargets: ["Heavy triple 310-320 if recovered", "Reduce accessory volume if needed"],
  },
  {
    title: "Taper and Test",
    weeks: "Week 12",
    goals: ["Reduce fatigue", "Keep short speed and strength touches", "Test fresh"],
    runTargets: ["Reduce total volume by 40-50%", "Short, sharp speed touches only"],
    plankTargets: ["Light practice holds", "No max-effort holds until test"],
    deadliftTargets: ["Light openers only", "Test order: Deadlift → Push-ups → Plank → Two-mile run"],
  },
];

export const DELOAD_GUIDANCE = [
  "Reduce push-up volume by 35-50%",
  "Reduce run volume by 25-40%",
  "Reduce deadlift loads by 10-15%",
  "Keep plank practice but reduce max-effort holds",
];
