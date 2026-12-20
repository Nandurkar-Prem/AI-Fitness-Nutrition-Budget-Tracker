export type ExpenseCategoryType =
  | "FOOD"
  | "GROCERIES"
  | "SUPPLEMENTS"
  | "GYM"
  | "FITNESS_EQUIPMENT"
  | "TRANSPORTATION"
  | "HEALTHCARE"
  | "PERSONAL_CARE"
  | "OTHER";

export type PaymentMethod =
  | "CASH"
  | "UPI"
  | "CREDIT_CARD"
  | "DEBIT_CARD"
  | "NET_BANKING"
  | "OTHER";

export const EXPENSE_CATEGORY_TYPES: ExpenseCategoryType[] = [
  "FOOD",
  "GROCERIES",
  "SUPPLEMENTS",
  "GYM",
  "FITNESS_EQUIPMENT",
  "TRANSPORTATION",
  "HEALTHCARE",
  "PERSONAL_CARE",
  "OTHER",
];

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategoryType, string> = {
  FOOD: "Food & Dining",
  GROCERIES: "Groceries",
  SUPPLEMENTS: "Supplements",
  GYM: "Gym Membership",
  FITNESS_EQUIPMENT: "Fitness Equipment",
  TRANSPORTATION: "Transportation",
  HEALTHCARE: "Healthcare",
  PERSONAL_CARE: "Personal Care",
  OTHER: "Other",
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  "UPI",
  "CASH",
  "CREDIT_CARD",
  "DEBIT_CARD",
  "NET_BANKING",
  "OTHER",
];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  UPI: "UPI",
  CASH: "Cash",
  CREDIT_CARD: "Credit Card",
  DEBIT_CARD: "Debit Card",
  NET_BANKING: "Net Banking",
  OTHER: "Other",
};

export interface CreateExpenseRequest {
  category: ExpenseCategoryType;
  title: string;
  description?: string | null;
  amount: number;
  currency: string;
  expenseDate: string; // ISO YYYY-MM-DD
  merchant?: string | null;
  paymentMethod?: PaymentMethod | null;
  budgetId?: number | null;
}

export type UpdateExpenseRequest = CreateExpenseRequest;

export interface ExpenseFilterRequest {
  startDate?: string; // ISO YYYY-MM-DD
  endDate?: string; // ISO YYYY-MM-DD
  category?: ExpenseCategoryType | "";
  budgetId?: number;
  currency?: string;
}

export interface ExpenseResponse {
  id: number;
  userId: number;
  budgetId?: number | null;
  category: ExpenseCategoryType;
  title: string;
  description?: string | null;
  amount: number;
  currency: string;
  expenseDate: string; // ISO YYYY-MM-DD
  merchant?: string | null;
  paymentMethod?: PaymentMethod | null;
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyExpenseSummaryResponse {
  year: number;
  month: number;
  currency: string;
  totalExpenses: number;
  totalTransactions: number;
  averageExpense: number;
}

export interface CategoryExpenseSummaryResponse {
  category: ExpenseCategoryType;
  currency: string;
  totalAmount: number;
  transactionCount: number;
  percentage: number;
}

export interface ExpenseAnalyticsResponse {
  monthlySummary: MonthlyExpenseSummaryResponse;
  categorySummaries: CategoryExpenseSummaryResponse[];
}

export interface MonthlySpendingTrendResponse {
  year: number;
  month: number;
  currency: string;
  totalAmount: number;
  transactionCount: number;
}

export interface BudgetExpenseSummaryResponse {
  budgetId: number;
  budgetName: string;
  totalBudget: number;
  totalSpent: number;
  remainingAmount: number;
  utilizationPercentage: number;
  exceeded: boolean;
  currency: string;
  startDate: string; // ISO YYYY-MM-DD
  endDate: string; // ISO YYYY-MM-DD
}

export interface BudgetCategorySpendingResponse {
  category: ExpenseCategoryType;
  allocatedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  utilizationPercentage: number;
  exceeded: boolean;
  currency: string;
}