export type SplitPreset =
  | "PUSH"
  | "PULL"
  | "LEGS"
  | "FULL_BODY"
  | "CARDIO"
  | "CUSTOM";

export type MuscleGroup =
  | "CHEST"
  | "BACK"
  | "LEGS"
  | "ARMS"
  | "SHOULDERS"
  | "CORE";

export interface WorkoutSet {
  id: string;
  setNumber: number;
  weightKg: number;
  reps: number;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: number;
  name: string;
  muscleGroup: MuscleGroup;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  split: SplitPreset;
  isRestDay: boolean;
  completed: boolean;
  estimatedDurationMin: number;
  exercises: WorkoutExercise[];
}

export interface ExerciseCatalogItem {
  id: number;
  name: string;
  muscleGroup: MuscleGroup;
  defaultSets: number;
  defaultReps: number;
  defaultWeightKg: number;
}

export interface WeeklyConsistencyDay {
  label: string; // M, T, W, T, F, S, S
  date: string; // YYYY-MM-DD
  completed: boolean;
  isToday: boolean;
}

export interface WeeklyConsistency {
  goalDays: number;
  completedDays: number;
  days: WeeklyConsistencyDay[];
}

export interface ExerciseCatalogQuery {
  search?: string;
  muscleGroup?: MuscleGroup | "ALL";
}

export interface WorkoutMetrics {
  completedSets: number;
  totalSets: number;
  totalVolumeKg: number;
  allSetsCompleted: boolean;
}

export type DayOfWeek =
  | "MON"
  | "TUE"
  | "WED"
  | "THU"
  | "FRI"
  | "SAT"
  | "SUN";

export interface ScheduledExercise {
  id: string;
  exerciseId: number;
  name: string;
  muscleGroup: MuscleGroup;
  sets: number;
  reps: number;
  weightKg: number;
}

export interface WorkoutScheduleDay {
  dayOfWeek: DayOfWeek;
  label: string;
  title: string;
  split: SplitPreset;
  isRestDay: boolean;
  exercises: ScheduledExercise[];
}

export interface WorkoutSchedule {
  days: WorkoutScheduleDay[];
}