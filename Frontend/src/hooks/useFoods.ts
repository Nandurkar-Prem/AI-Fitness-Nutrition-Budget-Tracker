import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { foodService } from '../services/food.service';
import type { FoodFilterParams } from '../components/types/food.types';

export const foodKeys = {
  all: ['foods'] as const,
  list: (params: FoodFilterParams) => [...foodKeys.all, 'list', params] as const,
  detail: (id: number) => [...foodKeys.all, 'detail', id] as const,
};

export function useFoods(params: FoodFilterParams) {
  return useQuery({
    queryKey: foodKeys.list(params),
    queryFn: () => foodService.getFoods(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
}

export function useFoodById(id: number | null) {
  return useQuery({
    queryKey: foodKeys.detail(id ?? 0),
    queryFn: () => foodService.getFoodById(id!),
    enabled: id !== null,
    staleTime: 1000 * 60 * 5,
  });
}