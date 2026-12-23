import api from "./apiClient";
import type {
  GoalRequest,
  GoalResponse,
  GoalStatus,
} from "../components/types/goal.types";

const GOALS_BASE = "/goals";

export const goalApi = {
  createGoal: async (payload: GoalRequest): Promise<GoalResponse> => {
    const { data } = await api.post<GoalResponse>(GOALS_BASE, payload);
    return data;
  },

  getMyGoals: async (): Promise<GoalResponse[]> => {
    const { data } = await api.get<GoalResponse[]>(GOALS_BASE);
    return data;
  },

  getGoalById: async (id: number): Promise<GoalResponse> => {
    const { data } = await api.get<GoalResponse>(`${GOALS_BASE}/${id}`);
    return data;
  },

  updateGoal: async (id: number, payload: GoalRequest): Promise<GoalResponse> => {
    const { data } = await api.put<GoalResponse>(`${GOALS_BASE}/${id}`, payload);
    return data;
  },

  updateGoalStatus: async (
    id: number,
    status: GoalStatus
  ): Promise<GoalResponse> => {
    const { data } = await api.patch<GoalResponse>(
      `${GOALS_BASE}/${id}/status`,
      null,
      { params: { status } }
    );
    return data;
  },

  deleteGoal: async (id: number): Promise<void> => {
    await api.delete(`${GOALS_BASE}/${id}`);
  },
};