import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  exerciseApi,
  workoutApi,
  workoutExerciseApi,
  workoutSetApi,
} from "../services/workoutApi";
import type {
  AddWorkoutExerciseRequest,
  ExerciseCategory,
  UpdateWorkoutExerciseRequest,
  UpsertExerciseRequest,
  UpsertWorkoutRequest,
  UpsertWorkoutSetRequest,
} from "../components/types/workout.types";

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error && typeof error === "object" && "message" in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return fallback;
};

// ---------------- QUERY KEYS ----------------

export const exerciseKeys = {
  all: ["exercises"] as const,
  list: (onlyActive: boolean, category?: ExerciseCategory | "ALL") =>
    [...exerciseKeys.all, { onlyActive, category: category ?? "ALL" }] as const,
  detail: (id: number) => [...exerciseKeys.all, "detail", id] as const,
};

export const workoutKeys = {
  all: ["workouts"] as const,
  list: () => [...workoutKeys.all, "list"] as const,
  detail: (id: number) => [...workoutKeys.all, "detail", id] as const,
  byDate: (date: string) => [...workoutKeys.all, "date", date] as const,
  byDateRange: (startDate: string, endDate: string) =>
    [...workoutKeys.all, "range", startDate, endDate] as const,
};

// ---------------- EXERCISE HOOKS ----------------

export function useExercises(options?: {
  onlyActive?: boolean;
  category?: ExerciseCategory | "ALL";
}) {
  const onlyActive = options?.onlyActive ?? true;
  const category = options?.category ?? "ALL";

  return useQuery({
    queryKey: exerciseKeys.list(onlyActive, category),
    queryFn: () => {
      if (category !== "ALL") {
        return onlyActive
          ? exerciseApi.getActiveByCategory(category)
          : exerciseApi.getByCategory(category);
      }
      return onlyActive ? exerciseApi.getActive() : exerciseApi.getAll();
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpsertExerciseRequest) => exerciseApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: exerciseKeys.all });
      toast.success("Exercise added to library");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to create exercise")),
  });
}

export function useUpdateExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      exerciseId,
      payload,
    }: {
      exerciseId: number;
      payload: UpsertExerciseRequest;
    }) => exerciseApi.update(exerciseId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: exerciseKeys.all });
      toast.success("Exercise updated");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to update exercise")),
  });
}

export function useDeactivateExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (exerciseId: number) => exerciseApi.deactivate(exerciseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: exerciseKeys.all });
      toast.success("Exercise deactivated");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to deactivate exercise")),
  });
}

// ---------------- WORKOUT HOOKS ----------------

export function useWorkouts() {
  return useQuery({
    queryKey: workoutKeys.list(),
    queryFn: workoutApi.getAll,
  });
}

export function useWorkoutsByDate(date: string) {
  return useQuery({
    queryKey: workoutKeys.byDate(date),
    queryFn: () => workoutApi.getByDate(date),
    enabled: Boolean(date),
  });
}

export function useWorkoutsByDateRange(startDate: string, endDate: string) {
  return useQuery({
    queryKey: workoutKeys.byDateRange(startDate, endDate),
    queryFn: () => workoutApi.getByDateRange(startDate, endDate),
    enabled: Boolean(startDate && endDate),
  });
}

export function useWorkoutById(workoutId: number | null) {
  return useQuery({
    queryKey: workoutKeys.detail(workoutId ?? 0),
    queryFn: () => workoutApi.getById(workoutId!),
    enabled: workoutId !== null && workoutId > 0,
  });
}

export function useCreateWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpsertWorkoutRequest) => workoutApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.all });
      toast.success("Workout session created");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to create workout")),
  });
}

export function useUpdateWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      workoutId,
      payload,
    }: {
      workoutId: number;
      payload: UpsertWorkoutRequest;
    }) => workoutApi.update(workoutId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.all });
      toast.success("Workout updated");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to update workout")),
  });
}

export function useDeleteWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (workoutId: number) => workoutApi.delete(workoutId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.all });
      toast.success("Workout deleted");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to delete workout")),
  });
}

// ---------------- WORKOUT EXERCISE HOOKS ----------------

export function useAddWorkoutExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      workoutId,
      payload,
    }: {
      workoutId: number;
      payload: AddWorkoutExerciseRequest;
    }) => workoutExerciseApi.add(workoutId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.all });
      toast.success("Exercise added to workout");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to add exercise")),
  });
}

export function useUpdateWorkoutExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      workoutId,
      workoutExerciseId,
      payload,
    }: {
      workoutId: number;
      workoutExerciseId: number;
      payload: UpdateWorkoutExerciseRequest;
    }) => workoutExerciseApi.update(workoutId, workoutExerciseId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.all });
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to update exercise")),
  });
}

export function useRemoveWorkoutExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      workoutId,
      workoutExerciseId,
    }: {
      workoutId: number;
      workoutExerciseId: number;
    }) => workoutExerciseApi.remove(workoutId, workoutExerciseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.all });
      toast.success("Exercise removed from workout");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to remove exercise")),
  });
}

// ---------------- WORKOUT SET HOOKS ----------------

export function useAddWorkoutSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      workoutId,
      workoutExerciseId,
      payload,
    }: {
      workoutId: number;
      workoutExerciseId: number;
      payload: UpsertWorkoutSetRequest;
    }) => workoutSetApi.add(workoutId, workoutExerciseId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.all });
      toast.success("Set logged");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to log set")),
  });
}

export function useUpdateWorkoutSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      workoutId,
      workoutExerciseId,
      setId,
      payload,
    }: {
      workoutId: number;
      workoutExerciseId: number;
      setId: number;
      payload: UpsertWorkoutSetRequest;
    }) => workoutSetApi.update(workoutId, workoutExerciseId, setId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.all });
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to update set")),
  });
}

export function useDeleteWorkoutSet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      workoutId,
      workoutExerciseId,
      setId,
    }: {
      workoutId: number;
      workoutExerciseId: number;
      setId: number;
    }) => workoutSetApi.delete(workoutId, workoutExerciseId, setId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.all });
      toast.success("Set removed");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to delete set")),
  });
}