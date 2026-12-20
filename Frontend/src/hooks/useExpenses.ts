import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type {
  CreateExpenseRequest,
  ExpenseFilterRequest,
  UpdateExpenseRequest,
} from "../components/types/expense.types";
import { expenseApi } from "../services/expenseApi";
import { budgetKeys } from "./useBudgets";

export const expenseKeys = {
  all: ["expenses"] as const,
  lists: () => [...expenseKeys.all, "list"] as const,
  allList: () => [...expenseKeys.lists(), "all"] as const,
  filtered: (filter?: ExpenseFilterRequest) =>
    [...expenseKeys.lists(), "filter", filter ?? {}] as const,
  details: () => [...expenseKeys.all, "detail"] as const,
  detail: (expenseId: number) => [...expenseKeys.details(), expenseId] as const,
  analytics: {
    all: () => ["expenses", "analytics"] as const,
    monthly: (year: number, month: number, currency: string) =>
      ["expenses", "analytics", "monthly", year, month, currency] as const,
    categories: (year: number, month: number, currency: string) =>
      ["expenses", "analytics", "categories", year, month, currency] as const,
    combined: (year: number, month: number, currency: string) =>
      ["expenses", "analytics", "combined", year, month, currency] as const,
    trends: (year: number, currency: string) =>
      ["expenses", "analytics", "trends", year, currency] as const,
    budget: (budgetId: number) =>
      ["expenses", "analytics", "budget", budgetId] as const,
    budgetCategories: (budgetId: number) =>
      ["expenses", "analytics", "budget", budgetId, "categories"] as const,
  },
};

function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "response" in err) {
    const res = (err as { response?: { data?: { message?: string } } })
      .response;
    if (res?.data?.message) return res.data.message;
  }
  return err instanceof Error ? err.message : fallback;
}

export function useAllExpenses() {
  return useQuery({
    queryKey: expenseKeys.allList(),
    queryFn: expenseApi.getAllExpenses,
  });
}

export function useFilteredExpenses(
  filter?: ExpenseFilterRequest,
  enabled = true
) {
  return useQuery({
    queryKey: expenseKeys.filtered(filter),
    queryFn: () => expenseApi.filterExpenses(filter),
    enabled,
  });
}

export function useExpense(expenseId: number | null | undefined) {
  return useQuery({
    queryKey: expenseKeys.detail(expenseId ?? -1),
    queryFn: () => expenseApi.getExpenseById(expenseId as number),
    enabled: typeof expenseId === "number" && expenseId > 0,
  });
}

export function useMonthlyExpenseSummary(
  year: number,
  month: number,
  currency = "INR",
  enabled = true
) {
  return useQuery({
    queryKey: expenseKeys.analytics.monthly(year, month, currency),
    queryFn: () =>
      expenseApi.analytics.getMonthlySummary(year, month, currency),
    enabled,
  });
}

export function useCategoryExpenseSummary(
  year: number,
  month: number,
  currency = "INR",
  enabled = true
) {
  return useQuery({
    queryKey: expenseKeys.analytics.categories(year, month, currency),
    queryFn: () =>
      expenseApi.analytics.getCategorySummary(year, month, currency),
    enabled,
  });
}

export function useCombinedExpenseAnalytics(
  year: number,
  month: number,
  currency = "INR",
  enabled = true
) {
  return useQuery({
    queryKey: expenseKeys.analytics.combined(year, month, currency),
    queryFn: () =>
      expenseApi.analytics.getCombinedAnalytics(year, month, currency),
    enabled,
  });
}

export function useMonthlySpendingTrends(
  year: number,
  currency = "INR",
  enabled = true
) {
  return useQuery({
    queryKey: expenseKeys.analytics.trends(year, currency),
    queryFn: () => expenseApi.analytics.getMonthlyTrends(year, currency),
    enabled,
  });
}

export function useBudgetExpenseSummary(budgetId: number | null | undefined) {
  return useQuery({
    queryKey: expenseKeys.analytics.budget(budgetId ?? -1),
    queryFn: () => expenseApi.analytics.getBudgetSummary(budgetId as number),
    enabled: typeof budgetId === "number" && budgetId > 0,
  });
}

export function useBudgetCategorySpending(budgetId: number | null | undefined) {
  return useQuery({
    queryKey: expenseKeys.analytics.budgetCategories(budgetId ?? -1),
    queryFn: () =>
      expenseApi.analytics.getBudgetCategorySpending(budgetId as number),
    enabled: typeof budgetId === "number" && budgetId > 0,
  });
}

function invalidateBudgetAndExpenseCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  budgetId?: number | null
) {
  queryClient.invalidateQueries({ queryKey: expenseKeys.all });
  queryClient.invalidateQueries({ queryKey: budgetKeys.all });
  if (typeof budgetId === "number" && budgetId > 0) {
    queryClient.invalidateQueries({
      queryKey: expenseKeys.analytics.budget(budgetId),
    });
    queryClient.invalidateQueries({
      queryKey: expenseKeys.analytics.budgetCategories(budgetId),
    });
  }
}

export function useCreateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateExpenseRequest) =>
      expenseApi.createExpense(payload),
    onSuccess: (created) => {
      invalidateBudgetAndExpenseCaches(queryClient, created.budgetId);
      toast.success(`Expense "${created.title}" logged.`);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to log expense."));
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      expenseId,
      payload,
    }: {
      expenseId: number;
      payload: UpdateExpenseRequest;
    }) => expenseApi.updateExpense(expenseId, payload),
    onSuccess: (updated) => {
      invalidateBudgetAndExpenseCaches(queryClient, updated.budgetId);
      toast.success(`Expense "${updated.title}" updated.`);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to update expense."));
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      expenseId,
    }: {
      expenseId: number;
      budgetId?: number | null;
    }) => expenseApi.deleteExpense(expenseId),
    onSuccess: (_, { budgetId }) => {
      invalidateBudgetAndExpenseCaches(queryClient, budgetId);
      toast.success("Expense deleted.");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to delete expense."));
    },
  });
}