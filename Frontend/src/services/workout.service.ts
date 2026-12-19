import axios from "axios";
import {
  applyMockScheduleToSession,
  EXERCISE_CATALOG_MOCK,
  getMockSchedule,
  getMockSession,
  getMockWeeklyConsistency,
  saveMockScheduleDay,
  saveMockSession,
} from "../components/data/workout.mock";
import type {
  ExerciseCatalogItem,
  ExerciseCatalogQuery,
  WeeklyConsistency,
  WorkoutSchedule,
  WorkoutScheduleDay,
  WorkoutSession,
} from "../components/types/workout.types";

const USE_MOCK_API =
  import.meta.env.VITE_USE_MOCK_API === "true" ||
  import.meta.env.VITE_USE_MOCK_API === undefined;

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(
  /\/+$/,
  ""
);

const apiClient = axios.create({
  baseURL: API_BASE_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

const MOCK_DELAY_MS = 120;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(value), MOCK_DELAY_MS);
  });
}

export const workoutService = {
  async getSessionByDate(date: string): Promise<WorkoutSession> {
    if (USE_MOCK_API) {
      return delay(getMockSession(date));
    }

    const { data } = await apiClient.get<WorkoutSession>("/workouts", {
      params: { date },
    });
    return data;
  },

  async saveSession(session: WorkoutSession): Promise<WorkoutSession> {
    if (USE_MOCK_API) {
      return delay(saveMockSession(session));
    }

    const { data } = await apiClient.put<WorkoutSession>(
      `/workouts/${encodeURIComponent(session.date)}`,
      session
    );
    return data;
  },

  async toggleFinishSession(
    date: string,
    completed?: boolean
  ): Promise<WorkoutSession> {
    if (USE_MOCK_API) {
      const current = getMockSession(date);
      const nextCompleted =
        typeof completed === "boolean" ? completed : !current.completed;
      const updated = saveMockSession({
        ...current,
        completed: nextCompleted,
      });
      return delay(updated);
    }

    const { data } = await apiClient.post<WorkoutSession>(
      `/workouts/${encodeURIComponent(date)}/finish`,
      typeof completed === "boolean" ? { completed } : undefined
    );
    return data;
  },

  async searchExercises(
    query: ExerciseCatalogQuery = {}
  ): Promise<ExerciseCatalogItem[]> {
    const search = (query.search ?? "").trim().toLowerCase();
    const muscleGroup = query.muscleGroup ?? "ALL";

    if (USE_MOCK_API) {
      const filtered = EXERCISE_CATALOG_MOCK.filter((item) => {
        const matchesMuscle =
          muscleGroup === "ALL" || item.muscleGroup === muscleGroup;
        const matchesSearch =
          !search || item.name.toLowerCase().includes(search);
        return matchesMuscle && matchesSearch;
      });
      return delay(filtered);
    }

    const { data } = await apiClient.get<ExerciseCatalogItem[]>(
      "/workouts/exercises",
      {
        params: {
          search: search || undefined,
          muscleGroup: muscleGroup === "ALL" ? undefined : muscleGroup,
        },
      }
    );
    return data;
  },

  async getWeeklyConsistency(date: string): Promise<WeeklyConsistency> {
    if (USE_MOCK_API) {
      return delay(getMockWeeklyConsistency(date));
    }

    const { data } = await apiClient.get<WeeklyConsistency>(
      "/workouts/consistency",
      {
        params: { date },
      }
    );
    return data;
  },

  async getSchedule(): Promise<WorkoutSchedule> {
    if (USE_MOCK_API) {
      return delay(getMockSchedule());
    }

    const { data } = await apiClient.get<WorkoutSchedule>("/workouts/schedule");
    return data;
  },

  async saveScheduleDay(
    dayPlan: WorkoutScheduleDay
  ): Promise<WorkoutScheduleDay> {
    if (USE_MOCK_API) {
      return delay(saveMockScheduleDay(dayPlan));
    }

    const { data } = await apiClient.put<WorkoutScheduleDay>(
      `/workouts/schedule/${encodeURIComponent(dayPlan.dayOfWeek)}`,
      dayPlan
    );
    return data;
  },

  async applyScheduleToDate(date: string): Promise<WorkoutSession> {
    if (USE_MOCK_API) {
      return delay(applyMockScheduleToSession(date));
    }

    const { data } = await apiClient.post<WorkoutSession>(
      `/workouts/${encodeURIComponent(date)}/apply-schedule`
    );
    return data;
  },
};