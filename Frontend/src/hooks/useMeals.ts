import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mealsService } from "../services/mealService";
import type {
  CreateMealTemplateRequest,
  MealTemplateResponse,
  MealType,
  UpdateMealTemplateRequest,
  YesterdayMealSlot,
} from "../components/types/meals";

export const MEALS_QUERY_KEYS = {
  all: ["meals"] as const,
  templates: ["meals", "templates"] as const,
  catalog: ["meals", "catalog"] as const,
  yesterdaySlots: ["meals", "yesterday-slots"] as const,
  todayLogs: ["meals", "today-logs"] as const,
};

export function useMealTemplates() {
  return useQuery({
    queryKey: MEALS_QUERY_KEYS.templates,
    queryFn: () => mealsService.getMealTemplates(),
  });
}

export function useFoodCatalog() {
  return useQuery({
    queryKey: MEALS_QUERY_KEYS.catalog,
    queryFn: () => mealsService.getFoodCatalog(),
  });
}

export function useYesterdaySlots() {
  return useQuery({
    queryKey: MEALS_QUERY_KEYS.yesterdaySlots,
    queryFn: () => mealsService.getYesterdaySlots(),
  });
}

export function useTodayMealLogs() {
  return useQuery({
    queryKey: MEALS_QUERY_KEYS.todayLogs,
    queryFn: () => mealsService.getTodayLogs(),
  });
}

export function useCreateMealTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMealTemplateRequest) =>
      mealsService.createMealTemplate(payload),
    onSuccess: (created) => {
      queryClient.setQueryData<MealTemplateResponse[]>(
        MEALS_QUERY_KEYS.templates,
        (prev) => (prev ? [created, ...prev] : [created])
      );
      queryClient.invalidateQueries({ queryKey: MEALS_QUERY_KEYS.templates });
    },
  });
}

export function useUpdateMealTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateMealTemplateRequest;
    }) => mealsService.updateMealTemplate(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData<MealTemplateResponse[]>(
        MEALS_QUERY_KEYS.templates,
        (prev) =>
          prev ? prev.map((m) => (m.id === updated.id ? updated : m)) : [updated]
      );
      queryClient.invalidateQueries({ queryKey: MEALS_QUERY_KEYS.templates });
    },
  });
}

export function useDeleteMealTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => mealsService.deleteMealTemplate(id),
    onSuccess: (_data, id) => {
      queryClient.setQueryData<MealTemplateResponse[]>(
        MEALS_QUERY_KEYS.templates,
        (prev) => (prev ? prev.filter((m) => m.id !== id) : [])
      );
      queryClient.invalidateQueries({ queryKey: MEALS_QUERY_KEYS.templates });
    },
  });
}

export function useLogMealTemplateToToday() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (meal: MealTemplateResponse) =>
      mealsService.logMealTemplateToToday(meal),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MEALS_QUERY_KEYS.templates });
      queryClient.invalidateQueries({ queryKey: MEALS_QUERY_KEYS.todayLogs });
    },
  });
}

export function useQuickCopyYesterdaySlot() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      slot,
      targetMealType,
    }: {
      slot: YesterdayMealSlot;
      targetMealType?: MealType;
    }) => mealsService.quickCopyYesterdaySlot(slot, targetMealType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MEALS_QUERY_KEYS.todayLogs });
    },
  });
}