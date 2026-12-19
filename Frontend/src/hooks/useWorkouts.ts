import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  buildExercisesFromPreset,
  EXERCISE_CATALOG_MOCK,
} from "../components/data/workout.mock";
import type {
  ExerciseCatalogItem,
  MuscleGroup,
  SplitPreset,
  WorkoutMetrics,
  WorkoutSchedule,
  WorkoutScheduleDay,
  WorkoutSession,
} from "../components/types/workout.types";
import { workoutService } from "../services/workout.service";

export const workoutKeys = {
  all: ["workouts"] as const,
  session: (date: string) => [...workoutKeys.all, "session", date] as const,
  consistency: (date: string) =>
    [...workoutKeys.all, "consistency", date] as const,
  exercises: (search: string, muscleGroup: MuscleGroup | "ALL") =>
    [...workoutKeys.all, "exercises", { search, muscleGroup }] as const,
  schedule: () => [...workoutKeys.all, "schedule"] as const,
};

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function estimateDurationFromExercises(session: WorkoutSession): number {
  const totalSets = session.exercises.reduce(
    (sum, ex) => sum + ex.sets.length,
    0
  );
  if (totalSets === 0) return 0;
  return Math.max(10, Math.round(totalSets * 3.2));
}

export function calculateWorkoutMetrics(
  session: WorkoutSession | undefined
): WorkoutMetrics {
  if (!session || session.isRestDay) {
    return {
      completedSets: 0,
      totalSets: 0,
      totalVolumeKg: 0,
      allSetsCompleted: false,
    };
  }

  let completedSets = 0;
  let totalSets = 0;
  let totalVolumeKg = 0;

  for (const exercise of session.exercises) {
    for (const set of exercise.sets) {
      totalSets += 1;
      if (set.completed) {
        completedSets += 1;
        totalVolumeKg += Math.max(0, set.weightKg) * Math.max(0, set.reps);
      }
    }
  }

  return {
    completedSets,
    totalSets,
    totalVolumeKg: Math.round(totalVolumeKg),
    allSetsCompleted: totalSets > 0 && completedSets === totalSets,
  };
}

interface UseWorkoutsOptions {
  date: string;
  search?: string;
  muscleGroup?: MuscleGroup | "ALL";
}

export function useWorkouts({
  date,
  search = "",
  muscleGroup = "ALL",
}: UseWorkoutsOptions) {
  const queryClient = useQueryClient();
  const normalizedSearch = search.trim();

  const sessionQuery = useQuery({
    queryKey: workoutKeys.session(date),
    queryFn: () => workoutService.getSessionByDate(date),
    staleTime: 30_000,
  });

  const consistencyQuery = useQuery({
    queryKey: workoutKeys.consistency(date),
    queryFn: () => workoutService.getWeeklyConsistency(date),
    staleTime: 30_000,
  });

  const scheduleQuery = useQuery({
    queryKey: workoutKeys.schedule(),
    queryFn: () => workoutService.getSchedule(),
    staleTime: 60_000,
  });

  const exercisesQuery = useQuery({
    queryKey: workoutKeys.exercises(normalizedSearch, muscleGroup),
    queryFn: () =>
      workoutService.searchExercises({
        search: normalizedSearch,
        muscleGroup,
      }),
    staleTime: 5 * 60_000,
    placeholderData: EXERCISE_CATALOG_MOCK,
  });

  const invalidateWorkoutQueries = useCallback(
    async (targetDate: string) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: workoutKeys.session(targetDate),
        }),
        queryClient.invalidateQueries({
          queryKey: workoutKeys.consistency(targetDate),
        }),
      ]);
    },
    [queryClient]
  );

  const saveSessionMutation = useMutation({
    mutationFn: (nextSession: WorkoutSession) =>
      workoutService.saveSession(nextSession),
    onMutate: async (nextSession) => {
      await queryClient.cancelQueries({
        queryKey: workoutKeys.session(nextSession.date),
      });
      const previousSession = queryClient.getQueryData<WorkoutSession>(
        workoutKeys.session(nextSession.date)
      );
      queryClient.setQueryData(workoutKeys.session(nextSession.date), nextSession);
      return { previousSession };
    },
    onError: (_err, nextSession, context) => {
      if (context?.previousSession) {
        queryClient.setQueryData(
          workoutKeys.session(nextSession.date),
          context.previousSession
        );
      }
    },
    onSettled: async (_data, _err, nextSession) => {
      await invalidateWorkoutQueries(nextSession.date);
    },
  });

  const finishMutation = useMutation({
    mutationFn: (params: { targetDate: string; completed?: boolean }) =>
      workoutService.toggleFinishSession(params.targetDate, params.completed),
    onMutate: async ({ targetDate, completed }) => {
      await queryClient.cancelQueries({
        queryKey: workoutKeys.session(targetDate),
      });
      const previousSession = queryClient.getQueryData<WorkoutSession>(
        workoutKeys.session(targetDate)
      );
      if (previousSession) {
        const nextCompleted =
          typeof completed === "boolean"
            ? completed
            : !previousSession.completed;
        queryClient.setQueryData<WorkoutSession>(workoutKeys.session(targetDate), {
          ...previousSession,
          completed: nextCompleted,
        });
      }
      return { previousSession };
    },
    onError: (_err, { targetDate }, context) => {
      if (context?.previousSession) {
        queryClient.setQueryData(
          workoutKeys.session(targetDate),
          context.previousSession
        );
      }
    },
    onSettled: async (_data, _err, { targetDate }) => {
      await invalidateWorkoutQueries(targetDate);
    },
  });

  const saveScheduleDayMutation = useMutation({
    mutationFn: (dayPlan: WorkoutScheduleDay) =>
      workoutService.saveScheduleDay(dayPlan),
    onMutate: async (dayPlan) => {
      await queryClient.cancelQueries({ queryKey: workoutKeys.schedule() });
      const previousSchedule = queryClient.getQueryData<WorkoutSchedule>(
        workoutKeys.schedule()
      );
      if (previousSchedule) {
        queryClient.setQueryData<WorkoutSchedule>(workoutKeys.schedule(), {
          ...previousSchedule,
          days: previousSchedule.days.map((d) =>
            d.dayOfWeek === dayPlan.dayOfWeek ? dayPlan : d
          ),
        });
      }
      return { previousSchedule };
    },
    onError: (_err, _dayPlan, context) => {
      if (context?.previousSchedule) {
        queryClient.setQueryData(
          workoutKeys.schedule(),
          context.previousSchedule
        );
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: workoutKeys.schedule() });
    },
  });

  const applyScheduleMutation = useMutation({
    mutationFn: (targetDate: string) =>
      workoutService.applyScheduleToDate(targetDate),
    onSuccess: async (updatedSession, targetDate) => {
      queryClient.setQueryData(workoutKeys.session(targetDate), updatedSession);
      await invalidateWorkoutQueries(targetDate);
    },
  });

  const commitSession = useCallback(
    (updater: (current: WorkoutSession) => WorkoutSession) => {
      const current = sessionQuery.data;
      if (!current) return;
      const updated = updater(current);
      saveSessionMutation.mutate(updated);
    },
    [sessionQuery.data, saveSessionMutation]
  );

  const setRestDay = useCallback(
    (isRestDay: boolean) => {
      commitSession((current) => ({
        ...current,
        isRestDay,
        completed: isRestDay ? false : current.completed,
        estimatedDurationMin: isRestDay ? 0 : current.estimatedDurationMin || 30,
      }));
    },
    [commitSession]
  );

  const updateTitle = useCallback(
    (title: string) => {
      commitSession((current) => ({
        ...current,
        title,
        split: "CUSTOM",
      }));
    },
    [commitSession]
  );

  const applySplitPreset = useCallback(
    (split: Exclude<SplitPreset, "CUSTOM">, replaceExisting = true) => {
      const labelMap: Record<Exclude<SplitPreset, "CUSTOM">, string> = {
        PUSH: "Push Day",
        PULL: "Pull Day",
        LEGS: "Legs Day",
        FULL_BODY: "Full Body",
        CARDIO: "Cardio Session",
      };

      commitSession((current) => {
        const presetExercises = buildExercisesFromPreset(
          split,
          createId(split.toLowerCase())
        );
        const exercises = replaceExisting
          ? presetExercises
          : [...current.exercises, ...presetExercises];

        const nextSession: WorkoutSession = {
          ...current,
          isRestDay: false,
          completed: false,
          split,
          title: labelMap[split],
          exercises,
        };

        return {
          ...nextSession,
          estimatedDurationMin: estimateDurationFromExercises(nextSession),
        };
      });
    },
    [commitSession]
  );

  const updateDuration = useCallback(
    (estimatedDurationMin: number) => {
      const safeValue = Math.max(0, Math.min(360, Math.round(estimatedDurationMin)));
      commitSession((current) => ({
        ...current,
        estimatedDurationMin: safeValue,
      }));
    },
    [commitSession]
  );

  const addExercise = useCallback(
    (item: ExerciseCatalogItem) => {
      commitSession((current) => {
        const nextExercise = {
          id: createId("ex"),
          exerciseId: item.id,
          name: item.name,
          muscleGroup: item.muscleGroup,
          sets: Array.from({ length: item.defaultSets }, (_, idx) => ({
            id: createId("set"),
            setNumber: idx + 1,
            weightKg: item.defaultWeightKg,
            reps: item.defaultReps,
            completed: false,
          })),
        };

        const nextSession: WorkoutSession = {
          ...current,
          isRestDay: false,
          completed: false,
          exercises: [...current.exercises, nextExercise],
        };

        return {
          ...nextSession,
          estimatedDurationMin: estimateDurationFromExercises(nextSession),
        };
      });
    },
    [commitSession]
  );

  const removeExercise = useCallback(
    (exerciseId: string) => {
      commitSession((current) => {
        const nextSession: WorkoutSession = {
          ...current,
          exercises: current.exercises.filter((ex) => ex.id !== exerciseId),
        };
        return {
          ...nextSession,
          estimatedDurationMin: estimateDurationFromExercises(nextSession),
        };
      });
    },
    [commitSession]
  );

  const addSet = useCallback(
    (exerciseId: string) => {
      commitSession((current) => {
        const nextSession: WorkoutSession = {
          ...current,
          completed: false,
          exercises: current.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex;
            const prevSet = ex.sets[ex.sets.length - 1];
            const nextSet = {
              id: createId("set"),
              setNumber: ex.sets.length + 1,
              weightKg: prevSet ? prevSet.weightKg : 0,
              reps: prevSet ? prevSet.reps : 10,
              completed: false,
            };
            return { ...ex, sets: [...ex.sets, nextSet] };
          }),
        };

        return {
          ...nextSession,
          estimatedDurationMin: estimateDurationFromExercises(nextSession),
        };
      });
    },
    [commitSession]
  );

  const updateSet = useCallback(
    (
      exerciseId: string,
      setId: string,
      patch: Partial<{ weightKg: number; reps: number; completed: boolean }>
    ) => {
      commitSession((current) => ({
        ...current,
        exercises: current.exercises.map((ex) => {
          if (ex.id !== exerciseId) return ex;
          return {
            ...ex,
            sets: ex.sets.map((s) =>
              s.id === setId
                ? {
                    ...s,
                    weightKg:
                      patch.weightKg !== undefined
                        ? Math.max(0, patch.weightKg)
                        : s.weightKg,
                    reps:
                      patch.reps !== undefined
                        ? Math.max(0, Math.round(patch.reps))
                        : s.reps,
                    completed:
                      patch.completed !== undefined
                        ? patch.completed
                        : s.completed,
                  }
                : s
            ),
          };
        }),
      }));
    },
    [commitSession]
  );

  const toggleFinishWorkout = useCallback(
    (completed?: boolean) => {
      finishMutation.mutate({ targetDate: date, completed });
    },
    [finishMutation, date]
  );

  const saveScheduleDay = useCallback(
    (dayPlan: WorkoutScheduleDay) => {
      saveScheduleDayMutation.mutate(dayPlan);
    },
    [saveScheduleDayMutation]
  );

  const applyScheduleToDate = useCallback(
    (targetDate: string) => {
      applyScheduleMutation.mutate(targetDate);
    },
    [applyScheduleMutation]
  );

  const metrics = useMemo(
    () => calculateWorkoutMetrics(sessionQuery.data),
    [sessionQuery.data]
  );

  return {
    session: sessionQuery.data,
    consistency: consistencyQuery.data,
    schedule: scheduleQuery.data,
    exerciseCatalog: exercisesQuery.data ?? EXERCISE_CATALOG_MOCK,
    metrics,
    isLoading: sessionQuery.isLoading,
    isError: sessionQuery.isError,
    isCatalogLoading: exercisesQuery.isFetching,
    isSaving: saveSessionMutation.isPending || finishMutation.isPending,
    isScheduleSaving: saveScheduleDayMutation.isPending,
    isApplyingSchedule: applyScheduleMutation.isPending,
    setRestDay,
    updateTitle,
    applySplitPreset,
    updateDuration,
    addExercise,
    removeExercise,
    addSet,
    updateSet,
    toggleFinishWorkout,
    saveScheduleDay,
    applyScheduleToDate,
  };
}