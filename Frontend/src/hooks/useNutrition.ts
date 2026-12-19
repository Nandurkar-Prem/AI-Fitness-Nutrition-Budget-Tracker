import { useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { mealApi } from "../services/mealApi";
import {
  buildDailyNutrition,
  getCurrentLocalTime,
} from "../services/nutrition.service";
import { useFoods } from "./useFoods";
import { mealKeys, useMealsByDate } from "./useMeals";
import type {
  MealItemRequest as BackendMealItemRequest,
  MealResponse as BackendMealResponse,
  MealType,
} from "../components/types/meal.types";
import type {
  MealItemRequest,
  UpdateMealItemRequest,
} from "../components/types/nutrition.types";

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error && typeof error === "object" && "message" in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return fallback;
};

const toBackendItems = (meal: BackendMealResponse): BackendMealItemRequest[] =>
  (meal.mealItems ?? []).map((item) => ({
    foodId: item.foodId,
    quantity: Number(item.quantity),
    quantityUnit: item.quantityUnit,
  }));

export function useDailyNutrition(date: string) {
  const mealsQuery = useMealsByDate(date);
  const foodsQuery = useFoods({ onlyActive: false });

  const data = useMemo(() => {
    if (!mealsQuery.data) return undefined;
    return buildDailyNutrition(date, mealsQuery.data, foodsQuery.data ?? []);
  }, [date, mealsQuery.data, foodsQuery.data]);

  return {
    data,
    isLoading: mealsQuery.isLoading,
    isFetching: mealsQuery.isFetching || foodsQuery.isFetching,
    isError: mealsQuery.isError,
    error: mealsQuery.error,
    refetch: mealsQuery.refetch,
  };
}

export function useAddMealItem(date: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      mealType,
      payload,
    }: {
      mealType: MealType;
      payload: MealItemRequest;
    }) => {
      const mealsForDate =
        queryClient.getQueryData<BackendMealResponse[]>(mealKeys.byDate(date)) ??
        (await mealApi.getByDate(date));

      const existingMeal = mealsForDate.find((m) => m.mealType === mealType);

      const newItem: BackendMealItemRequest = {
        foodId: payload.foodId,
        quantity: payload.quantity,
        quantityUnit: payload.unit,
      };

      if (existingMeal) {
        return mealApi.update(existingMeal.id, {
          mealType: existingMeal.mealType,
          mealDate: existingMeal.mealDate,
          mealTime: existingMeal.mealTime ?? getCurrentLocalTime(),
          notes: existingMeal.notes ?? undefined,
          mealItems: [...toBackendItems(existingMeal), newItem],
        });
      }

      return mealApi.create({
        mealType,
        mealDate: date,
        mealTime: getCurrentLocalTime(),
        mealItems: [newItem],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mealKeys.all });
      toast.success("Item added to meal");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to add item to meal"));
    },
  });
}

export function useUpdateMealItem(date: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateMealItemRequest) => {
      const mealsForDate =
        queryClient.getQueryData<BackendMealResponse[]>(mealKeys.byDate(date)) ??
        (await mealApi.getByDate(date));

      const targetMeal = mealsForDate.find((m) => m.id === payload.mealId);
      if (!targetMeal) {
        throw new Error("Meal record not found for update.");
      }

      const updatedItems: BackendMealItemRequest[] = targetMeal.mealItems.map(
        (item) =>
          item.id === payload.itemId
            ? {
                foodId: item.foodId,
                quantity: payload.quantity,
                quantityUnit: payload.unit,
              }
            : {
                foodId: item.foodId,
                quantity: Number(item.quantity),
                quantityUnit: item.quantityUnit,
              }
      );

      return mealApi.update(targetMeal.id, {
        mealType: targetMeal.mealType,
        mealDate: targetMeal.mealDate,
        mealTime: targetMeal.mealTime ?? getCurrentLocalTime(),
        notes: targetMeal.notes ?? undefined,
        mealItems: updatedItems,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mealKeys.all });
      toast.success("Serving size updated");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to update serving size"));
    },
  });
}

export function useDeleteMealItem(date: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      mealId,
      itemId,
    }: {
      mealId: number;
      itemId: number;
    }) => {
      const mealsForDate =
        queryClient.getQueryData<BackendMealResponse[]>(mealKeys.byDate(date)) ??
        (await mealApi.getByDate(date));

      const targetMeal = mealsForDate.find((m) => m.id === mealId);
      if (!targetMeal) {
        throw new Error("Meal record not found.");
      }

      const remainingItems: BackendMealItemRequest[] = targetMeal.mealItems
        .filter((item) => item.id !== itemId)
        .map((item) => ({
          foodId: item.foodId,
          quantity: Number(item.quantity),
          quantityUnit: item.quantityUnit,
        }));

      // Backend requires @NotEmpty mealItems, so delete the whole meal if empty
      if (remainingItems.length === 0) {
        await mealApi.delete(targetMeal.id);
        return;
      }

      await mealApi.update(targetMeal.id, {
        mealType: targetMeal.mealType,
        mealDate: targetMeal.mealDate,
        mealTime: targetMeal.mealTime ?? getCurrentLocalTime(),
        notes: targetMeal.notes ?? undefined,
        mealItems: remainingItems,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mealKeys.all });
      toast.success("Item removed");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to remove item"));
    },
  });
}