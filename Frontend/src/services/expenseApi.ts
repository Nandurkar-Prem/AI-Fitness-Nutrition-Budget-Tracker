import api from "./apiClient";
import type {
  BudgetCategorySpendingResponse,
  BudgetExpenseSummaryResponse,
  CategoryExpenseSummaryResponse,
  CreateExpenseRequest,
  ExpenseAnalyticsResponse,
  ExpenseFilterRequest,
  ExpenseResponse,
  MonthlyExpenseSummaryResponse,
  MonthlySpendingTrendResponse,
  UpdateExpenseRequest,
} from "../components/types/expense.types";

const EXPENSES_BASE = "/expenses";
const ANALYTICS_BASE = "/expenses/analytics";

function cleanFilterParams(filter?: ExpenseFilterRequest) {
  if (!filter) return undefined;

  const params: Record<string, string | number> = {};
  if (filter.startDate) params.startDate = filter.startDate;
  if (filter.endDate) params.endDate = filter.endDate;
  if (filter.category) params.category = filter.category;
  if (typeof filter.budgetId === "number") params.budgetId = filter.budgetId;
  if (filter.currency) params.currency = filter.currency.toUpperCase();

  return Object.keys(params).length > 0 ? params : undefined;
}

export const expenseApi = {
  createExpense: async (
    payload: CreateExpenseRequest
  ): Promise<ExpenseResponse> => {
    const { data } = await api.post<ExpenseResponse>(EXPENSES_BASE, payload);
    return data;
  },

  getAllExpenses: async (): Promise<ExpenseResponse[]> => {
    const { data } = await api.get<ExpenseResponse[]>(EXPENSES_BASE);
    return data;
  },

  filterExpenses: async (
    filter?: ExpenseFilterRequest
  ): Promise<ExpenseResponse[]> => {
    const { data } = await api.get<ExpenseResponse[]>(`${EXPENSES_BASE}/filter`, {
      params: cleanFilterParams(filter),
    });
    return data;
  },

  getExpenseById: async (expenseId: number): Promise<ExpenseResponse> => {
    const { data } = await api.get<ExpenseResponse>(
      `${EXPENSES_BASE}/${expenseId}`
    );
    return data;
  },

  updateExpense: async (
    expenseId: number,
    payload: UpdateExpenseRequest
  ): Promise<ExpenseResponse> => {
    const { data } = await api.put<ExpenseResponse>(
      `${EXPENSES_BASE}/${expenseId}`,
      payload
    );
    return data;
  },

  deleteExpense: async (expenseId: number): Promise<void> => {
    await api.delete(`${EXPENSES_BASE}/${expenseId}`);
  },

  analytics: {
    getMonthlySummary: async (
      year: number,
      month: number,
      currency = "INR"
    ): Promise<MonthlyExpenseSummaryResponse> => {
      const { data } = await api.get<MonthlyExpenseSummaryResponse>(
        `${ANALYTICS_BASE}/monthly`,
        { params: { year, month, currency: currency.toUpperCase() } }
      );
      return data;
    },

    getCategorySummary: async (
      year: number,
      month: number,
      currency = "INR"
    ): Promise<CategoryExpenseSummaryResponse[]> => {
      const { data } = await api.get<CategoryExpenseSummaryResponse[]>(
        `${ANALYTICS_BASE}/categories`,
        { params: { year, month, currency: currency.toUpperCase() } }
      );
      return data;
    },

    getCombinedAnalytics: async (
      year: number,
      month: number,
      currency = "INR"
    ): Promise<ExpenseAnalyticsResponse> => {
      const { data } = await api.get<ExpenseAnalyticsResponse>(ANALYTICS_BASE, {
        params: { year, month, currency: currency.toUpperCase() },
      });
      return data;
    },

    getMonthlyTrends: async (
      year: number,
      currency = "INR"
    ): Promise<MonthlySpendingTrendResponse[]> => {
      const { data } = await api.get<MonthlySpendingTrendResponse[]>(
        `${ANALYTICS_BASE}/trends`,
        { params: { year, currency: currency.toUpperCase() } }
      );
      return data;
    },

    getBudgetSummary: async (
      budgetId: number
    ): Promise<BudgetExpenseSummaryResponse> => {
      const { data } = await api.get<BudgetExpenseSummaryResponse>(
        `${ANALYTICS_BASE}/budgets/${budgetId}`
      );
      return data;
    },

    getBudgetCategorySpending: async (
      budgetId: number
    ): Promise<BudgetCategorySpendingResponse[]> => {
      const { data } = await api.get<BudgetCategorySpendingResponse[]>(
        `${ANALYTICS_BASE}/budgets/${budgetId}/categories`
      );
      return data;
    },
  },
};