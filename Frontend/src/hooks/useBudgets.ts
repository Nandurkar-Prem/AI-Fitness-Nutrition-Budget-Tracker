import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type {
  BudgetCategoryRequest,
  BudgetCategoryType,
  CreateBudgetRequest,
  UpdateBudgetRequest,
} from "../components/types/budget.types";
import { budgetApi } from "../services/budgetApi";

export const budgetKeys = {
  all: ["budgets"] as const,
  lists: () => [...budgetKeys.all, "list"] as const,
  allList: () => [...budgetKeys.lists(), "all"] as const,
  activeList: () => [...budgetKeys.lists(), "active"] as const,
  dateRange: (startDate: string, endDate: string) =>
    [...budgetKeys.lists(), "range", startDate, endDate] as const,
  details: () => [...budgetKeys.all, "detail"] as const,
  detail: (budgetId: number) => [...budgetKeys.details(), budgetId] as const,
};

function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "response" in err) {
    const res = (err as { response?: { data?: { message?: string } } })
      .response;
    if (res?.data?.message) return res.data.message;
  }
  return err instanceof Error ? err.message : fallback;
}

export function useAllBudgets() {
  return useQuery({
    queryKey: budgetKeys.allList(),
    queryFn: budgetApi.getAllBudgets,
  });
}

export function useActiveBudgets() {
  return useQuery({
    queryKey: budgetKeys.activeList(),
    queryFn: budgetApi.getActiveBudgets,
  });
}

export function useBudgetsByDateRange(
  startDate: string,
  endDate: string,
  enabled = true
) {
  return useQuery({
    queryKey: budgetKeys.dateRange(startDate, endDate),
    queryFn: () => budgetApi.getBudgetsByDateRange(startDate, endDate),
    enabled: enabled && Boolean(startDate) && Boolean(endDate),
  });
}

export function useBudget(budgetId: number | null | undefined) {
  return useQuery({
    queryKey: budgetKeys.detail(budgetId ?? -1),
    queryFn: () => budgetApi.getBudgetById(budgetId as number),
    enabled: typeof budgetId === "number" && budgetId > 0,
  });
}

export function useCreateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBudgetRequest) => budgetApi.createBudget(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: budgetKeys.all });
      queryClient.invalidateQueries({ queryKey: ["expenses", "analytics"] });
      toast.success(`Budget "${created.name}" created.`);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to create budget."));
    },
  });
}

export function useUpdateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      budgetId,
      payload,
    }: {
      budgetId: number;
      payload: UpdateBudgetRequest;
    }) => budgetApi.updateBudget(budgetId, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: budgetKeys.all });
      queryClient.invalidateQueries({ queryKey: ["expenses", "analytics"] });
      toast.success(`Budget "${updated.name}" updated.`);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to update budget."));
    },
  });
}

export function useDeactivateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (budgetId: number) => budgetApi.deactivateBudget(budgetId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetKeys.all });
      queryClient.invalidateQueries({ queryKey: ["expenses", "analytics"] });
      toast.success("Budget deactivated.");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to deactivate budget."));
    },
  });
}

export function useAddBudgetCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      budgetId,
      payload,
    }: {
      budgetId: number;
      payload: BudgetCategoryRequest;
    }) => budgetApi.addCategory(budgetId, payload),
    onSuccess: (_, { budgetId }) => {
      queryClient.invalidateQueries({ queryKey: budgetKeys.all });
      queryClient.invalidateQueries({
        queryKey: ["expenses", "analytics", "budget", budgetId],
      });
      toast.success("Category allocation added.");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to add category allocation."));
    },
  });
}

export function useUpdateBudgetCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      budgetId,
      category,
      payload,
    }: {
      budgetId: number;
      category: BudgetCategoryType;
      payload: BudgetCategoryRequest;
    }) => budgetApi.updateCategoryAllocation(budgetId, category, payload),
    onSuccess: (_, { budgetId }) => {
      queryClient.invalidateQueries({ queryKey: budgetKeys.all });
      queryClient.invalidateQueries({
        queryKey: ["expenses", "analytics", "budget", budgetId],
      });
      toast.success("Category allocation updated.");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to update category allocation."));
    },
  });
}

export function useRemoveBudgetCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      budgetId,
      category,
    }: {
      budgetId: number;
      category: BudgetCategoryType;
    }) => budgetApi.removeCategory(budgetId, category),
    onSuccess: (_, { budgetId }) => {
      queryClient.invalidateQueries({ queryKey: budgetKeys.all });
      queryClient.invalidateQueries({
        queryKey: ["expenses", "analytics", "budget", budgetId],
      });
      toast.success("Category allocation removed.");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to remove category allocation."));
    },
  });
}