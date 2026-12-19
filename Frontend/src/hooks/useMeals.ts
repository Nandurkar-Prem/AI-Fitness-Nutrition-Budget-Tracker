import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mealApi } from '../services/mealApi';
import type { MealRequest, MealType } from '../components/types/meal.types';

export const mealKeys = {
  all: ['meals'] as const,
  lists: () => [...mealKeys.all, 'list'] as const,
  byDate: (date: string) => [...mealKeys.lists(), 'date', date] as const,
  byDateRange: (startDate: string, endDate: string) =>
    [...mealKeys.lists(), 'range', startDate, endDate] as const,
  byType: (mealType: MealType) =>
    [...mealKeys.lists(), 'type', mealType] as const,
  details: () => [...mealKeys.all, 'detail'] as const,
  detail: (id: number) => [...mealKeys.details(), id] as const,
};

export function useMeals() {
  return useQuery({
    queryKey: mealKeys.lists(),
    queryFn: mealApi.getAll,
    staleTime: 30_000,
  });
}

export function useMealsByDate(date: string) {
  return useQuery({
    queryKey: mealKeys.byDate(date),
    queryFn: () => mealApi.getByDate(date),
    enabled: Boolean(date),
    staleTime: 30_000,
  });
}

export function useMealsByDateRange(startDate: string, endDate: string) {
  return useQuery({
    queryKey: mealKeys.byDateRange(startDate, endDate),
    queryFn: () => mealApi.getByDateRange(startDate, endDate),
    enabled: Boolean(startDate && endDate),
    staleTime: 30_000,
  });
}

export function useMealsByType(mealType: MealType | null) {
  return useQuery({
    queryKey: mealKeys.byType(mealType ?? 'BREAKFAST'),
    queryFn: () => mealApi.getByType(mealType!),
    enabled: Boolean(mealType),
    staleTime: 30_000,
  });
}

export function useMealById(mealId: number | null) {
  return useQuery({
    queryKey: mealKeys.detail(mealId ?? 0),
    queryFn: () => mealApi.getById(mealId!),
    enabled: mealId !== null && mealId > 0,
  });
}

export function useCreateMeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MealRequest) => mealApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mealKeys.all });
    },
  });
}

export function useUpdateMeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      mealId,
      payload,
    }: {
      mealId: number;
      payload: MealRequest;
    }) => mealApi.update(mealId, payload),
    onSuccess: (updatedMeal) => {
      queryClient.setQueryData(mealKeys.detail(updatedMeal.id), updatedMeal);
      queryClient.invalidateQueries({ queryKey: mealKeys.all });
    },
  });
}

export function useDeleteMeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (mealId: number) => mealApi.delete(mealId),
    onSuccess: (_data, mealId) => {
      queryClient.removeQueries({ queryKey: mealKeys.detail(mealId) });
      queryClient.invalidateQueries({ queryKey: mealKeys.all });
    },
  });
}