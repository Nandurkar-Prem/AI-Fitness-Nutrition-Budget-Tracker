import api from "./apiClient";
import type {
  AddWorkoutExerciseRequest,
  ExerciseCategory,
  ExerciseResponse,
  UpdateWorkoutExerciseRequest,
  UpsertExerciseRequest,
  UpsertWorkoutRequest,
  UpsertWorkoutSetRequest,
  WorkoutExerciseResponse,
  WorkoutResponse,
  WorkoutSetResponse,
} from "../components/types/workout.types";

export const exerciseApi = {
  getAll: async (): Promise<ExerciseResponse[]> => {
    const { data } = await api.get<ExerciseResponse[]>("/exercises");
    return data;
  },

  getActive: async (): Promise<ExerciseResponse[]> => {
    const { data } = await api.get<ExerciseResponse[]>("/exercises/active");
    return data;
  },

  getById: async (exerciseId: number): Promise<ExerciseResponse> => {
    const { data } = await api.get<ExerciseResponse>(`/exercises/${exerciseId}`);
    return data;
  },

  getByCategory: async (
    category: ExerciseCategory
  ): Promise<ExerciseResponse[]> => {
    const { data } = await api.get<ExerciseResponse[]>(
      `/exercises/category/${category}`
    );
    return data;
  },

  getActiveByCategory: async (
    category: ExerciseCategory
  ): Promise<ExerciseResponse[]> => {
    const { data } = await api.get<ExerciseResponse[]>(
      `/exercises/active/category/${category}`
    );
    return data;
  },

  create: async (
    payload: UpsertExerciseRequest
  ): Promise<ExerciseResponse> => {
    const { data } = await api.post<ExerciseResponse>("/exercises", payload);
    return data;
  },

  update: async (
    exerciseId: number,
    payload: UpsertExerciseRequest
  ): Promise<ExerciseResponse> => {
    const { data } = await api.put<ExerciseResponse>(
      `/exercises/${exerciseId}`,
      payload
    );
    return data;
  },

  deactivate: async (exerciseId: number): Promise<void> => {
    await api.patch(`/exercises/${exerciseId}/deactivate`);
  },
};

export const workoutApi = {
  getAll: async (): Promise<WorkoutResponse[]> => {
    const { data } = await api.get<WorkoutResponse[]>("/workouts");
    return data;
  },

  getById: async (workoutId: number): Promise<WorkoutResponse> => {
    const { data } = await api.get<WorkoutResponse>(`/workouts/${workoutId}`);
    return data;
  },

  getByDate: async (date: string): Promise<WorkoutResponse[]> => {
    const { data } = await api.get<WorkoutResponse[]>(`/workouts/date/${date}`);
    return data;
  },

  getByDateRange: async (
    startDate: string,
    endDate: string
  ): Promise<WorkoutResponse[]> => {
    const { data } = await api.get<WorkoutResponse[]>("/workouts/date-range", {
      params: { startDate, endDate },
    });
    return data;
  },

  create: async (payload: UpsertWorkoutRequest): Promise<WorkoutResponse> => {
    const { data } = await api.post<WorkoutResponse>("/workouts", payload);
    return data;
  },

  update: async (
    workoutId: number,
    payload: UpsertWorkoutRequest
  ): Promise<WorkoutResponse> => {
    const { data } = await api.put<WorkoutResponse>(
      `/workouts/${workoutId}`,
      payload
    );
    return data;
  },

  delete: async (workoutId: number): Promise<void> => {
    await api.delete(`/workouts/${workoutId}`);
  },
};

export const workoutExerciseApi = {
  getByWorkout: async (
    workoutId: number
  ): Promise<WorkoutExerciseResponse[]> => {
    const { data } = await api.get<WorkoutExerciseResponse[]>(
      `/workouts/${workoutId}/exercises`
    );
    return data;
  },

  add: async (
    workoutId: number,
    payload: AddWorkoutExerciseRequest
  ): Promise<WorkoutExerciseResponse> => {
    const { data } = await api.post<WorkoutExerciseResponse>(
      `/workouts/${workoutId}/exercises`,
      payload
    );
    return data;
  },

  update: async (
    workoutId: number,
    workoutExerciseId: number,
    payload: UpdateWorkoutExerciseRequest
  ): Promise<WorkoutExerciseResponse> => {
    const { data } = await api.put<WorkoutExerciseResponse>(
      `/workouts/${workoutId}/exercises/${workoutExerciseId}`,
      payload
    );
    return data;
  },

  remove: async (
    workoutId: number,
    workoutExerciseId: number
  ): Promise<void> => {
    await api.delete(`/workouts/${workoutId}/exercises/${workoutExerciseId}`);
  },
};

export const workoutSetApi = {
  getByWorkoutExercise: async (
    workoutId: number,
    workoutExerciseId: number
  ): Promise<WorkoutSetResponse[]> => {
    const { data } = await api.get<WorkoutSetResponse[]>(
      `/workouts/${workoutId}/exercises/${workoutExerciseId}/sets`
    );
    return data;
  },

  add: async (
    workoutId: number,
    workoutExerciseId: number,
    payload: UpsertWorkoutSetRequest
  ): Promise<WorkoutSetResponse> => {
    const { data } = await api.post<WorkoutSetResponse>(
      `/workouts/${workoutId}/exercises/${workoutExerciseId}/sets`,
      payload
    );
    return data;
  },

  update: async (
    workoutId: number,
    workoutExerciseId: number,
    setId: number,
    payload: UpsertWorkoutSetRequest
  ): Promise<WorkoutSetResponse> => {
    const { data } = await api.put<WorkoutSetResponse>(
      `/workouts/${workoutId}/exercises/${workoutExerciseId}/sets/${setId}`,
      payload
    );
    return data;
  },

  delete: async (
    workoutId: number,
    workoutExerciseId: number,
    setId: number
  ): Promise<void> => {
    await api.delete(
      `/workouts/${workoutId}/exercises/${workoutExerciseId}/sets/${setId}`
    );
  },
};