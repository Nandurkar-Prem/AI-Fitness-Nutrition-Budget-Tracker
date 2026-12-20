export type BudgetPeriod = "WEEKLY" | "MONTHLY" | "YEARLY" | "CUSTOM";

export type BudgetCategoryType =
  | "FOOD"
  | "GROCERIES"
  | "SUPPLEMENTS"
  | "GYM"
  | "FITNESS_EQUIPMENT"
  | "OTHER";

export const BUDGET_PERIODS: BudgetPeriod[] = [
  "WEEKLY",
  "MONTHLY",
  "YEARLY",
  "CUSTOM",
];

export const BUDGET_PERIOD_LABELS: Record<BudgetPeriod, string> = {
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
  YEARLY: "Yearly",
  CUSTOM: "Custom",
};

export const BUDGET_CATEGORY_TYPES: BudgetCategoryType[] = [
  "FOOD",
  "GROCERIES",
  "SUPPLEMENTS",
  "GYM",
  "FITNESS_EQUIPMENT",
  "OTHER",
];

export const BUDGET_CATEGORY_LABELS: Record<BudgetCategoryType, string> = {
  FOOD: "Food & Dining",
  GROCERIES: "Groceries",
  SUPPLEMENTS: "Supplements",
  GYM: "Gym Membership",
  FITNESS_EQUIPMENT: "Fitness Equipment",
  OTHER: "Other",
};

export interface BudgetCategoryRequest {
  category: BudgetCategoryType;
  allocatedAmount: number;
}

export interface CreateBudgetRequest {
  name: string;
  description?: string;
  totalAmount: number;
  currency: string;
  budgetPeriod: BudgetPeriod;
  startDate: string; // ISO YYYY-MM-DD
  endDate: string; // ISO YYYY-MM-DD
  categories?: BudgetCategoryRequest[];
}

export interface UpdateBudgetRequest {
  name: string;
  description?: string;
  totalAmount: number;
  currency: string;
  budgetPeriod: BudgetPeriod;
  startDate: string; // ISO YYYY-MM-DD
  endDate: string; // ISO YYYY-MM-DD
}

export interface BudgetCategoryResponse {
  id: number;
  category: BudgetCategoryType;
  allocatedAmount: number;
}

export interface BudgetResponse {
  id: number;
  userId: number;
  name: string;
  description?: string | null;
  totalAmount: number;
  currency: string;
  budgetPeriod: BudgetPeriod;
  startDate: string; // ISO YYYY-MM-DD
  endDate: string; // ISO YYYY-MM-DD
  active: boolean;
  categories: BudgetCategoryResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface BudgetUtilizationResponse {
  budgetId: number;
  totalBudget: number;
  totalSpent: number;
  remainingAmount: number;
  utilizationPercentage: number;
  exceeded: boolean;
}

export function formatCurrency(
  amount: number | null | undefined,
  currency = "INR"
): string {
  const safeAmount = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  const code = (currency || "INR").toUpperCase();

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: code,
      maximumFractionDigits: safeAmount % 1 === 0 ? 0 : 2,
    }).format(safeAmount);
  } catch {
    return `${code} ${safeAmount.toFixed(2)}`;
  }
}