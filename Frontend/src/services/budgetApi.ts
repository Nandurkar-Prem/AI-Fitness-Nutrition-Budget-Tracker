import api from "./apiClient";
import type {
  BudgetCategoryRequest,
  BudgetCategoryResponse,
  BudgetCategoryType,
  BudgetResponse,
  CreateBudgetRequest,
  UpdateBudgetRequest,
} from "../components/types/budget.types";

const BUDGETS_BASE = "/budgets";

export const budgetApi = {
  createBudget: async (payload: CreateBudgetRequest): Promise<BudgetResponse> => {
    const { data } = await api.post<BudgetResponse>(BUDGETS_BASE, payload);
    return data;
  },

  getAllBudgets: async (): Promise<BudgetResponse[]> => {
    const { data } = await api.get<BudgetResponse[]>(BUDGETS_BASE);
    return data;
  },

  getActiveBudgets: async (): Promise<BudgetResponse[]> => {
    const { data } = await api.get<BudgetResponse[]>(`${BUDGETS_BASE}/active`);
    return data;
  },

  getBudgetsByDateRange: async (
    startDate: string,
    endDate: string
  ): Promise<BudgetResponse[]> => {
    const { data } = await api.get<BudgetResponse[]>(
      `${BUDGETS_BASE}/date-range`,
      { params: { startDate, endDate } }
    );
    return data;
  },

  getBudgetById: async (budgetId: number): Promise<BudgetResponse> => {
    const { data } = await api.get<BudgetResponse>(
      `${BUDGETS_BASE}/${budgetId}`
    );
    return data;
  },

  updateBudget: async (
    budgetId: number,
    payload: UpdateBudgetRequest
  ): Promise<BudgetResponse> => {
    const { data } = await api.put<BudgetResponse>(
      `${BUDGETS_BASE}/${budgetId}`,
      payload
    );
    return data;
  },

  deactivateBudget: async (budgetId: number): Promise<void> => {
    await api.delete(`${BUDGETS_BASE}/${budgetId}`);
  },

  addCategory: async (
    budgetId: number,
    payload: BudgetCategoryRequest
  ): Promise<BudgetCategoryResponse> => {
    const { data } = await api.post<BudgetCategoryResponse>(
      `${BUDGETS_BASE}/${budgetId}/categories`,
      payload
    );
    return data;
  },

  updateCategoryAllocation: async (
    budgetId: number,
    category: BudgetCategoryType,
    payload: BudgetCategoryRequest
  ): Promise<BudgetCategoryResponse> => {
    const { data } = await api.put<BudgetCategoryResponse>(
      `${BUDGETS_BASE}/${budgetId}/categories/${category}`,
      payload
    );
    return data;
  },

  removeCategory: async (
    budgetId: number,
    category: BudgetCategoryType
  ): Promise<void> => {
    await api.delete(`${BUDGETS_BASE}/${budgetId}/categories/${category}`);
  },
};