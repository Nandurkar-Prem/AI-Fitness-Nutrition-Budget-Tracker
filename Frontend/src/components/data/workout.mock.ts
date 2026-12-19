import type {
  ExerciseCatalogItem,
  MuscleGroup,
  SplitPreset,
  WeeklyConsistency,
  WorkoutExercise,
  WorkoutSession,
} from "../types/workout.types";

export const SPLIT_PRESETS: { value: Exclude<SplitPreset, "CUSTOM">; label: string }[] = [
  { value: "PUSH", label: "Push" },
  { value: "PULL", label: "Pull" },
  { value: "LEGS", label: "Legs" },
  { value: "FULL_BODY", label: "Full Body" },
  { value: "CARDIO", label: "Cardio" },
];

export const MUSCLE_FILTER_OPTIONS: { value: MuscleGroup | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "CHEST", label: "Chest" },
  { value: "BACK", label: "Back" },
  { value: "LEGS", label: "Legs" },
  { value: "ARMS", label: "Arms" },
  { value: "SHOULDERS", label: "Shoulders" },
  { value: "CORE", label: "Core" },
];

export const EXERCISE_CATALOG_MOCK: ExerciseCatalogItem[] = [
  { id: 101, name: "Barbell Bench Press", muscleGroup: "CHEST", defaultSets: 3, defaultReps: 10, defaultWeightKg: 60 },
  { id: 102, name: "Incline Dumbbell Press", muscleGroup: "CHEST", defaultSets: 3, defaultReps: 10, defaultWeightKg: 24 },
  { id: 103, name: "Cable Chest Fly", muscleGroup: "CHEST", defaultSets: 3, defaultReps: 12, defaultWeightKg: 15 },
  { id: 201, name: "Lat Pulldown", muscleGroup: "BACK", defaultSets: 3, defaultReps: 10, defaultWeightKg: 50 },
  { id: 202, name: "Seated Cable Row", muscleGroup: "BACK", defaultSets: 3, defaultReps: 10, defaultWeightKg: 55 },
  { id: 203, name: "Barbell Bent-Over Row", muscleGroup: "BACK", defaultSets: 3, defaultReps: 8, defaultWeightKg: 60 },
  { id: 301, name: "Barbell Back Squat", muscleGroup: "LEGS", defaultSets: 3, defaultReps: 8, defaultWeightKg: 80 },
  { id: 302, name: "Romanian Deadlift", muscleGroup: "LEGS", defaultSets: 3, defaultReps: 10, defaultWeightKg: 70 },
  { id: 303, name: "Leg Press", muscleGroup: "LEGS", defaultSets: 3, defaultReps: 12, defaultWeightKg: 120 },
  { id: 401, name: "Overhead Dumbbell Press", muscleGroup: "SHOULDERS", defaultSets: 3, defaultReps: 10, defaultWeightKg: 18 },
  { id: 402, name: "Lateral Raises", muscleGroup: "SHOULDERS", defaultSets: 3, defaultReps: 15, defaultWeightKg: 10 },
  { id: 501, name: "EZ-Bar Bicep Curl", muscleGroup: "ARMS", defaultSets: 3, defaultReps: 12, defaultWeightKg: 25 },
  { id: 502, name: "Tricep Rope Pushdown", muscleGroup: "ARMS", defaultSets: 3, defaultReps: 12, defaultWeightKg: 25 },
  { id: 601, name: "Hanging Leg Raise", muscleGroup: "CORE", defaultSets: 3, defaultReps: 12, defaultWeightKg: 0 },
  { id: 602, name: "Cable Crunch", muscleGroup: "CORE", defaultSets: 3, defaultReps: 15, defaultWeightKg: 30 },
];

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayIsoDate(): string {
  return formatIsoDate(new Date());
}

export function buildExercisesFromPreset(
  split: SplitPreset,
  seedPrefix: string
): WorkoutExercise[] {
  const pick = (ids: number[]): WorkoutExercise[] =>
    ids
      .map((id) => EXERCISE_CATALOG_MOCK.find((item) => item.id === id))
      .filter((item): item is ExerciseCatalogItem => Boolean(item))
      .map((item, exIdx) => ({
        id: `${seedPrefix}-ex-${exIdx + 1}-${item.id}`,
        exerciseId: item.id,
        name: item.name,
        muscleGroup: item.muscleGroup,
        sets: Array.from({ length: item.defaultSets }, (_, setIdx) => ({
          id: `${seedPrefix}-set-${item.id}-${setIdx + 1}`,
          setNumber: setIdx + 1,
          weightKg: item.defaultWeightKg,
          reps: item.defaultReps,
          completed: false,
        })),
      }));

  switch (split) {
    case "PUSH":
      return pick([101, 102, 401, 502]);
    case "PULL":
      return pick([201, 202, 203, 501]);
    case "LEGS":
      return pick([301, 302, 303, 601]);
    case "FULL_BODY":
      return pick([301, 101, 201, 602]);
    case "CARDIO":
      return pick([601, 602]);
    default:
      return pick([101, 201, 301]);
  }
}

const initialSessionsByDate = new Map<string, WorkoutSession>();

function seedInitialSessions(): void {
  if (initialSessionsByDate.size > 0) return;

  const today = new Date();
  const todayStr = formatIsoDate(today);

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = formatIsoDate(yesterday);

  initialSessionsByDate.set(todayStr, {
    id: `session-${todayStr}`,
    date: todayStr,
    title: "Push Day",
    split: "PUSH",
    isRestDay: false,
    completed: false,
    estimatedDurationMin: 35,
    exercises: [
      {
        id: "ex-bench",
        exerciseId: 101,
        name: "Barbell Bench Press",
        muscleGroup: "CHEST",
        sets: [
          { id: "s-1", setNumber: 1, weightKg: 60, reps: 10, completed: true },
          { id: "s-2", setNumber: 2, weightKg: 65, reps: 10, completed: true },
          { id: "s-3", setNumber: 3, weightKg: 65, reps: 8, completed: false },
        ],
      },
      {
        id: "ex-incline",
        exerciseId: 102,
        name: "Incline Dumbbell Press",
        muscleGroup: "CHEST",
        sets: [
          { id: "s-4", setNumber: 1, weightKg: 24, reps: 10, completed: true },
          { id: "s-5", setNumber: 2, weightKg: 24, reps: 10, completed: false },
          { id: "s-6", setNumber: 3, weightKg: 24, reps: 10, completed: false },
        ],
      },
    ],
  });

  initialSessionsByDate.set(yesterdayStr, {
    id: `session-${yesterdayStr}`,
    date: yesterdayStr,
    title: "Pull Day",
    split: "PULL",
    isRestDay: false,
    completed: true,
    estimatedDurationMin: 45,
    exercises: buildExercisesFromPreset("PULL", yesterdayStr).map((ex) => ({
      ...ex,
      sets: ex.sets.map((s) => ({ ...s, completed: true })),
    })),
  });
}

seedInitialSessions();

export function getMockSession(date: string): WorkoutSession {
  const existing = initialSessionsByDate.get(date);
  if (existing) {
    return structuredClone(existing);
  }

  return {
    id: `session-${date}`,
    date,
    title: "Workout Session",
    split: "CUSTOM",
    isRestDay: false,
    completed: false,
    estimatedDurationMin: 30,
    exercises: [],
  };
}

export function saveMockSession(session: WorkoutSession): WorkoutSession {
  const cloned = structuredClone(session);
  initialSessionsByDate.set(session.date, cloned);
  return structuredClone(cloned);
}

export function getMockWeeklyConsistency(anchorDate: string): WeeklyConsistency {
  const base = new Date(`${anchorDate}T00:00:00`);
  const dayOfWeek = base.getDay(); // 0 = Sun ... 6 = Sat
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(base);
  monday.setDate(base.getDate() + mondayOffset);

  const labels = ["M", "T", "W", "T", "F", "S", "S"];
  const todayStr = getTodayIsoDate();

  const days = labels.map((label, index) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + index);
    const iso = formatIsoDate(d);
    const session = initialSessionsByDate.get(iso);
    const completed = Boolean(session?.completed && !session?.isRestDay);

    return {
      label,
      date: iso,
      completed,
      isToday: iso === todayStr,
    };
  });

  const completedDays = days.filter((d) => d.completed).length;

  return {
    goalDays: 4,
    completedDays,
    days,
  };
}

import type {
  DayOfWeek,
  ScheduledExercise,
  WorkoutSchedule,
  WorkoutScheduleDay,
} from "../types/workout.types";

export const SCHEDULE_DAYS_META: { dayOfWeek: DayOfWeek; label: string }[] = [
  { dayOfWeek: "MON", label: "Mon" },
  { dayOfWeek: "TUE", label: "Tue" },
  { dayOfWeek: "WED", label: "Wed" },
  { dayOfWeek: "THU", label: "Thu" },
  { dayOfWeek: "FRI", label: "Fri" },
  { dayOfWeek: "SAT", label: "Sat" },
  { dayOfWeek: "SUN", label: "Sun" },
];

export function getDayOfWeekFromIsoDate(isoDate: string): DayOfWeek {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "MON";
  const order: DayOfWeek[] = [
    "SUN",
    "MON",
    "TUE",
    "WED",
    "THU",
    "FRI",
    "SAT",
  ];
  return order[parsed.getDay()];
}

function buildScheduledExercises(
  ids: number[],
  prefix: string
): ScheduledExercise[] {
  return ids
    .map((id) => EXERCISE_CATALOG_MOCK.find((item) => item.id === id))
    .filter((item): item is ExerciseCatalogItem => Boolean(item))
    .map((item, idx) => ({
      id: `${prefix}-sched-${idx + 1}-${item.id}`,
      exerciseId: item.id,
      name: item.name,
      muscleGroup: item.muscleGroup,
      sets: item.defaultSets,
      reps: item.defaultReps,
      weightKg: item.defaultWeightKg,
    }));
}

const scheduleByDay = new Map<DayOfWeek, WorkoutScheduleDay>();

function seedInitialSchedule(): void {
  if (scheduleByDay.size > 0) return;

  const defaults: WorkoutScheduleDay[] = [
    {
      dayOfWeek: "MON",
      label: "Mon",
      title: "Push Day",
      split: "PUSH",
      isRestDay: false,
      exercises: buildScheduledExercises([101, 102, 401, 502], "mon"),
    },
    {
      dayOfWeek: "TUE",
      label: "Tue",
      title: "Pull Day",
      split: "PULL",
      isRestDay: false,
      exercises: buildScheduledExercises([201, 202, 203, 501], "tue"),
    },
    {
      dayOfWeek: "WED",
      label: "Wed",
      title: "Rest & Mobility",
      split: "CUSTOM",
      isRestDay: true,
      exercises: [],
    },
    {
      dayOfWeek: "THU",
      label: "Thu",
      title: "Legs Day",
      split: "LEGS",
      isRestDay: false,
      exercises: buildScheduledExercises([301, 302, 303, 601], "thu"),
    },
    {
      dayOfWeek: "FRI",
      label: "Fri",
      title: "Upper & Core",
      split: "FULL_BODY",
      isRestDay: false,
      exercises: buildScheduledExercises([101, 201, 402, 602], "fri"),
    },
    {
      dayOfWeek: "SAT",
      label: "Sat",
      title: "Core & Conditioning",
      split: "CARDIO",
      isRestDay: false,
      exercises: buildScheduledExercises([601, 602], "sat"),
    },
    {
      dayOfWeek: "SUN",
      label: "Sun",
      title: "Rest Day",
      split: "CUSTOM",
      isRestDay: true,
      exercises: [],
    },
  ];

  for (const day of defaults) {
    scheduleByDay.set(day.dayOfWeek, day);
  }
}

seedInitialSchedule();

export function getMockSchedule(): WorkoutSchedule {
  return {
    days: SCHEDULE_DAYS_META.map(({ dayOfWeek }) =>
      structuredClone(scheduleByDay.get(dayOfWeek)!)
    ),
  };
}

export function saveMockScheduleDay(
  dayPlan: WorkoutScheduleDay
): WorkoutScheduleDay {
  const cloned = structuredClone(dayPlan);
  scheduleByDay.set(dayPlan.dayOfWeek, cloned);
  return structuredClone(cloned);
}

export function applyMockScheduleToSession(date: string): WorkoutSession {
  const dayOfWeek = getDayOfWeekFromIsoDate(date);
  const plan = scheduleByDay.get(dayOfWeek);
  const current = getMockSession(date);

  if (!plan || plan.isRestDay) {
    return saveMockSession({
      ...current,
      date,
      title: plan?.title ?? "Rest Day",
      split: plan?.split ?? "CUSTOM",
      isRestDay: true,
      completed: false,
      estimatedDurationMin: 0,
      exercises: [],
    });
  }

  const exercises: WorkoutExercise[] = plan.exercises.map((item, exIdx) => ({
    id: `applied-${date}-ex-${exIdx + 1}-${item.exerciseId}`,
    exerciseId: item.exerciseId,
    name: item.name,
    muscleGroup: item.muscleGroup,
    sets: Array.from({ length: Math.max(1, item.sets) }, (_, setIdx) => ({
      id: `applied-${date}-set-${item.exerciseId}-${setIdx + 1}`,
      setNumber: setIdx + 1,
      weightKg: item.weightKg,
      reps: item.reps,
      completed: false,
    })),
  }));

  const totalSets = exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
  const estimatedDurationMin =
    totalSets === 0 ? 0 : Math.max(10, Math.round(totalSets * 3.2));

  return saveMockSession({
    ...current,
    date,
    title: plan.title,
    split: plan.split,
    isRestDay: false,
    completed: false,
    estimatedDurationMin,
    exercises,
  });
}