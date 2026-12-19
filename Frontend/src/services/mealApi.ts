import { apiClient } from './apiClient';
import type {
  MealRequest,
  MealResponse,
  MealType,
} from '../components/types/meal.types';

export const mealApi = {
  getAll: async (): Promise<MealResponse[]> => {
    const { data } = await apiClient.get<MealResponse[]>('/meals');
    return data;
  },

  getById: async (mealId: number): Promise<MealResponse> => {
    const { data } = await apiClient.get<MealResponse>(`/meals/${mealId}`);
    return data;
  },

  getByDate: async (date: string): Promise<MealResponse[]> => {
    const { data } = await apiClient.get<MealResponse[]>(`/meals/date/${date}`);
    return data;
  },

  getByDateRange: async (
    startDate: string,
    endDate: string
  ): Promise<MealResponse[]> => {
    const { data } = await apiClient.get<MealResponse[]>('/meals/date-range', {
      params: { startDate, endDate },
    });
    return data;
  },

  getByType: async (mealType: MealType): Promise<MealResponse[]> => {
    const { data } = await apiClient.get<MealResponse[]>(
      `/meals/type/${mealType}`
    );
    return data;
  },

  create: async (payload: MealRequest): Promise<MealResponse> => {
    const { data } = await apiClient.post<MealResponse>('/meals', payload);
    return data;
  },

  update: async (
    mealId: number,
    payload: MealRequest
  ): Promise<MealResponse> => {
    const { data } = await apiClient.put<MealResponse>(
      `/meals/${mealId}`,
      payload
    );
    return data;
  },

  delete: async (mealId: number): Promise<void> => {
    await apiClient.delete(`/meals/${mealId}`);
  },
};