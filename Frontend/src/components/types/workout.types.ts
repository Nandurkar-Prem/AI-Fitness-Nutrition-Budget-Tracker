export const EXERCISE_CATEGORIES = [
  "STRENGTH",
  "CARDIO",
  "FLEXIBILITY",
  "BALANCE",
  "SPORTS",
] as const;

export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number];

export const EXERCISE_CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  STRENGTH: "Strength",
  CARDIO: "Cardio",
  FLEXIBILITY: "Flexibility",
  BALANCE: "Balance",
  SPORTS: "Sports",
};

export const DIFFICULTY_LEVELS = [
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
] as const;

export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

// ---------------- REQUEST DTOs ----------------

export interface UpsertExerciseRequest {
  name: string;
  description?: string | null;
  category: ExerciseCategory;
  muscleGroup?: string | null;
  equipment?: string | null;
  difficultyLevel?: DifficultyLevel | null;
}

export interface UpsertWorkoutRequest {
  workoutDate: string; // YYYY-MM-DD
  startTime?: string | null; // HH:mm:ss
  endTime?: string | null; // HH:mm:ss
  durationMinutes?: number | null; // @Positive (> 0) or null
  notes?: string | null;
}

export interface AddWorkoutExerciseRequest {
  exerciseId: number;
  displayOrder: number; // >= 0
  notes?: string | null;
}

export interface UpdateWorkoutExerciseRequest {
  displayOrder: number; // >= 0
  notes?: string | null;
}

export interface UpsertWorkoutSetRequest {
  setNumber: number; // >= 1
  repetitions?: number | null; // @Positive (> 0) or null
  weight?: number | null; // >= 0
  durationSeconds?: number | null; // @Positive (> 0) or null
  distance?: number | null; // >= 0
  notes?: string | null;
}

// ---------------- RESPONSE DTOs ----------------

export interface ExerciseResponse {
  id: number;
  name: string;
  description: string | null;
  category: ExerciseCategory;
  muscleGroup: string | null;
  equipment: string | null;
  difficultyLevel: DifficultyLevel | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutSetResponse {
  id: number;
  setNumber: number;
  repetitions: number | null;
  weight: number | null;
  durationSeconds: number | null;
  distance: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutExerciseResponse {
  id: number;
  exercise: ExerciseResponse;
  displayOrder: number;
  notes: string | null;
  sets: WorkoutSetResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutResponse {
  id: number;
  workoutDate: string;
  startTime: string | null;
  endTime: string | null;
  durationMinutes: number | null;
  notes: string | null;
  workoutExercises: WorkoutExerciseResponse[];
  createdAt: string;
  updatedAt: string;
}