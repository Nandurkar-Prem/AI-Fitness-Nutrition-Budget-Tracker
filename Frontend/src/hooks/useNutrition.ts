import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  addMealItem,
  deleteMealItem,
  getDailyNutritionWorkbench,
  getFoods,
  updateMealItem,
  type FoodFilterParams,
} from "../services/nutrition.service";
import type {
  MealItemRequest,
  MealType,
  UpdateMealItemRequest,
} from "../components/types/nutrition.types";

// --------------------------------------------------
// Centralized Query Keys (for predictable invalidation)
// --------------------------------------------------

export const nutritionQueryKeys = {
  all: ["nutrition"] as const,
  daily: (date: string) => ["nutrition", "daily", date] as const,
  foods: (filters: FoodFilterParams) => ["nutrition", "foods", filters] as const,
};

// --------------------------------------------------
// Queries
// --------------------------------------------------

export const useDailyNutrition = (date: string) => {
  return useQuery({
    queryKey: nutritionQueryKeys.daily(date),
    queryFn: () => getDailyNutritionWorkbench(date),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useFoodCatalog = (filters: FoodFilterParams) => {
  return useQuery({
    queryKey: nutritionQueryKeys.foods(filters),
    queryFn: () => getFoods(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// --------------------------------------------------
// Mutations (auto-sync daily totals & ledger on success)
// --------------------------------------------------

export const useAddMealItem = (date: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      mealType,
      payload,
    }: {
      mealType: MealType;
      payload: MealItemRequest;
    }) => addMealItem(date, mealType, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: nutritionQueryKeys.daily(date),
      });
    },
  });
};

export const useUpdateMealItem = (date: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateMealItemRequest) =>
      updateMealItem(date, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: nutritionQueryKeys.daily(date),
      });
    },
  });
};

export const useDeleteMealItem = (date: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ mealId, itemId }: { mealId: number; itemId: number }) =>
      deleteMealItem(date, mealId, itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: nutritionQueryKeys.daily(date),
      });
    },
  });
};