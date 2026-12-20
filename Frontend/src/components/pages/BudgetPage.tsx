import { useMemo, useState } from "react";
import { BarChart3, ListOrdered, Plus, Wallet } from "lucide-react";

import { BudgetFormModal } from "../budgets/BudgetFormModal";
import { BudgetOverviewPanel } from "../budgets/BudgetOverviewPanel";
import { CategoryAllocationModal } from "../budgets/CategoryAllocationModal";
import { ExpenseAnalyticsPanel } from "../expenses/ExpenseAnalyticsPanel";
import { ExpenseFormModal } from "../expenses/ExpenseFormModal";
import { ExpenseLedgerPanel } from "../expenses/ExpenseLedgerPanel";
import {
  formatCurrency,
  type BudgetCategoryRequest,
  type BudgetCategoryResponse,
  type BudgetCategoryType,
  type BudgetResponse,
  type CreateBudgetRequest,
  type UpdateBudgetRequest,
} from "../types/budget.types";
import type {
  CreateExpenseRequest,
  ExpenseFilterRequest,
  ExpenseResponse,
  UpdateExpenseRequest,
} from "../types/expense.types";
import {
  useActiveBudgets,
  useAddBudgetCategory,
  useAllBudgets,
  useCreateBudget,
  useDeactivateBudget,
  useRemoveBudgetCategory,
  useUpdateBudget,
  useUpdateBudgetCategory,
} from "../../hooks/useBudgets";
import {
  useAllExpenses,
  useBudgetCategorySpending,
  useBudgetExpenseSummary,
  useCategoryExpenseSummary,
  useCreateExpense,
  useDeleteExpense,
  useFilteredExpenses,
  useMonthlyExpenseSummary,
  useMonthlySpendingTrends,
  useUpdateExpense,
} from "../../hooks/useExpenses";

type ActiveTab = "overview" | "ledger" | "analytics";

export function BudgetPage() {
  const now = new Date();
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [selectedBudgetId, setSelectedBudgetId] = useState<number | null>(null);

  // Analytics period state
  const [analyticsYear, setAnalyticsYear] = useState<number>(now.getFullYear());
  const [analyticsMonth, setAnalyticsMonth] = useState<number>(
    now.getMonth() + 1
  );
  const [analyticsCurrency, setAnalyticsCurrency] = useState<string>("INR");

  // Expense filter state
  const [expenseFilter, setExpenseFilter] = useState<ExpenseFilterRequest>({});
  const hasExpenseFilter = Boolean(
    expenseFilter.startDate ||
      expenseFilter.endDate ||
      expenseFilter.category ||
      expenseFilter.budgetId ||
      expenseFilter.currency
  );

  // Modals state
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetResponse | null>(
    null
  );

  const [allocationModalOpen, setAllocationModalOpen] = useState(false);
  const [allocationBudget, setAllocationBudget] =
    useState<BudgetResponse | null>(null);
  const [editingAllocation, setEditingAllocation] =
    useState<BudgetCategoryResponse | null>(null);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseResponse | null>(
    null
  );

  // Budget queries
  const activeBudgetsQuery = useActiveBudgets();
  const allBudgetsQuery = useAllBudgets();

  const activeBudgets = activeBudgetsQuery.data ?? [];
  const allBudgets = allBudgetsQuery.data ?? [];

  const effectiveSelectedBudgetId = useMemo(() => {
    if (
      selectedBudgetId != null &&
      allBudgets.some((b) => b.id === selectedBudgetId)
    ) {
      return selectedBudgetId;
    }
    return activeBudgets[0]?.id ?? allBudgets[0]?.id ?? null;
  }, [selectedBudgetId, activeBudgets, allBudgets]);

  // Expense queries
  const allExpensesQuery = useAllExpenses();
  const filteredExpensesQuery = useFilteredExpenses(
    expenseFilter,
    hasExpenseFilter
  );
  const expenses = hasExpenseFilter
    ? (filteredExpensesQuery.data ?? [])
    : (allExpensesQuery.data ?? []);

  // Analytics queries
  const monthlySummaryQuery = useMonthlyExpenseSummary(
    analyticsYear,
    analyticsMonth,
    analyticsCurrency
  );
  const categorySummaryQuery = useCategoryExpenseSummary(
    analyticsYear,
    analyticsMonth,
    analyticsCurrency
  );
  const trendsQuery = useMonthlySpendingTrends(
    analyticsYear,
    analyticsCurrency
  );
  const budgetSummaryQuery = useBudgetExpenseSummary(effectiveSelectedBudgetId);
  const budgetCategorySpendingQuery = useBudgetCategorySpending(
    effectiveSelectedBudgetId
  );

  // Mutations
  const createBudgetMutation = useCreateBudget();
  const updateBudgetMutation = useUpdateBudget();
  const deactivateBudgetMutation = useDeactivateBudget();
  const addCategoryMutation = useAddBudgetCategory();
  const updateCategoryMutation = useUpdateBudgetCategory();
  const removeCategoryMutation = useRemoveBudgetCategory();

  const createExpenseMutation = useCreateExpense();
  const updateExpenseMutation = useUpdateExpense();
  const deleteExpenseMutation = useDeleteExpense();

  const totalActiveBudget = activeBudgets.reduce(
    (sum, b) => sum + Number(b.totalAmount || 0),
    0
  );
  const primaryCurrency =
    activeBudgets[0]?.currency ?? allBudgets[0]?.currency ?? analyticsCurrency;

  // Budget handlers
  const handleOpenCreateBudget = () => {
    setEditingBudget(null);
    setBudgetModalOpen(true);
  };

  const handleOpenEditBudget = (budget: BudgetResponse) => {
    setEditingBudget(budget);
    setBudgetModalOpen(true);
  };

  const handleCreateBudget = async (payload: CreateBudgetRequest) => {
    const created = await createBudgetMutation.mutateAsync(payload);
    setSelectedBudgetId(created.id);
  };

  const handleUpdateBudget = async (
    budgetId: number,
    payload: UpdateBudgetRequest
  ) => {
    await updateBudgetMutation.mutateAsync({ budgetId, payload });
  };

  const handleDeactivateBudget = async (budget: BudgetResponse) => {
    if (!window.confirm(`Deactivate budget "${budget.name}"?`)) return;
    await deactivateBudgetMutation.mutateAsync(budget.id);
  };

  // Category allocation handlers
  const handleOpenAddCategory = (budget: BudgetResponse) => {
    setAllocationBudget(budget);
    setEditingAllocation(null);
    setAllocationModalOpen(true);
  };

  const handleOpenEditCategory = (
    budget: BudgetResponse,
    allocation: BudgetCategoryResponse
  ) => {
    setAllocationBudget(budget);
    setEditingAllocation(allocation);
    setAllocationModalOpen(true);
  };

  const handleAddCategory = async (
    budgetId: number,
    payload: BudgetCategoryRequest
  ) => {
    await addCategoryMutation.mutateAsync({ budgetId, payload });
  };

  const handleUpdateCategory = async (
    budgetId: number,
    category: BudgetCategoryType,
    payload: BudgetCategoryRequest
  ) => {
    await updateCategoryMutation.mutateAsync({ budgetId, category, payload });
  };

  const handleRemoveCategory = async (
    budgetId: number,
    category: BudgetCategoryType
  ) => {
    if (!window.confirm(`Remove ${category} allocation from this budget?`))
      return;
    await removeCategoryMutation.mutateAsync({ budgetId, category });
  };

  // Expense handlers
  const handleOpenCreateExpense = () => {
    setEditingExpense(null);
    setExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (expense: ExpenseResponse) => {
    setEditingExpense(expense);
    setExpenseModalOpen(true);
  };

  const handleCreateExpense = async (payload: CreateExpenseRequest) => {
    await createExpenseMutation.mutateAsync(payload);
  };

  const handleUpdateExpense = async (
    expenseId: number,
    payload: UpdateExpenseRequest
  ) => {
    await updateExpenseMutation.mutateAsync({ expenseId, payload });
  };

  const handleDeleteExpense = async (expense: ExpenseResponse) => {
    if (!window.confirm(`Delete expense "${expense.title}"?`)) return;
    await deleteExpenseMutation.mutateAsync({
      expenseId: expense.id,
      budgetId: expense.budgetId,
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Fitness Budget &amp; Expenses
          </h1>
          <p className="text-sm text-slate-400">
            Manage budgets, category allocations, transactions, and real-time
            utilization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenCreateBudget}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:border-emerald-500/50 hover:bg-slate-800"
          >
            <Plus className="h-4 w-4 text-emerald-400" />
            Create Budget
          </button>
          <button
            type="button"
            onClick={handleOpenCreateExpense}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            Log Expense
          </button>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Active Budgets ({activeBudgets.length})
          </p>
          <p className="mt-2 text-2xl font-bold text-white">
            {formatCurrency(totalActiveBudget, primaryCurrency)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Selected Budget Utilization
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-400">
            {budgetSummaryQuery.data
              ? `${Number(budgetSummaryQuery.data.utilizationPercentage || 0).toFixed(1)}%`
              : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Monthly Spend ({analyticsMonth}/{analyticsYear})
          </p>
          <p className="mt-2 text-2xl font-bold text-white">
            {formatCurrency(
              monthlySummaryQuery.data?.totalExpenses ?? 0,
              monthlySummaryQuery.data?.currency ?? analyticsCurrency
            )}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeTab === "overview"
              ? "bg-emerald-500 text-slate-950"
              : "bg-slate-900 text-slate-300 hover:bg-slate-800"
          }`}
        >
          <Wallet className="h-4 w-4" />
          Budgets &amp; Allocations
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("ledger")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeTab === "ledger"
              ? "bg-emerald-500 text-slate-950"
              : "bg-slate-900 text-slate-300 hover:bg-slate-800"
          }`}
        >
          <ListOrdered className="h-4 w-4" />
          Expense Ledger
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("analytics")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            activeTab === "analytics"
              ? "bg-emerald-500 text-slate-950"
              : "bg-slate-900 text-slate-300 hover:bg-slate-800"
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Analytics
        </button>
      </div>

      {/* Active Tab Body */}
      {activeTab === "overview" && (
        <BudgetOverviewPanel
          activeBudgets={activeBudgets}
          allBudgets={allBudgets}
          selectedBudgetId={effectiveSelectedBudgetId}
          categorySpending={budgetCategorySpendingQuery.data ?? []}
          isLoading={activeBudgetsQuery.isLoading || allBudgetsQuery.isLoading}
          onSelectBudget={setSelectedBudgetId}
          onEditBudget={handleOpenEditBudget}
          onDeactivateBudget={handleDeactivateBudget}
          onOpenAddCategory={handleOpenAddCategory}
          onOpenEditCategory={handleOpenEditCategory}
          onRemoveCategory={handleRemoveCategory}
        />
      )}

      {activeTab === "ledger" && (
        <ExpenseLedgerPanel
          expenses={expenses}
          budgets={allBudgets}
          filter={expenseFilter}
          isLoading={
            hasExpenseFilter
              ? filteredExpensesQuery.isLoading
              : allExpensesQuery.isLoading
          }
          onFilterChange={setExpenseFilter}
          onEditExpense={handleOpenEditExpense}
          onDeleteExpense={handleDeleteExpense}
        />
      )}

      {activeTab === "analytics" && (
        <ExpenseAnalyticsPanel
          year={analyticsYear}
          month={analyticsMonth}
          currency={analyticsCurrency}
          onYearChange={setAnalyticsYear}
          onMonthChange={setAnalyticsMonth}
          onCurrencyChange={setAnalyticsCurrency}
          monthlySummary={monthlySummaryQuery.data}
          categorySummaries={categorySummaryQuery.data ?? []}
          trends={trendsQuery.data ?? []}
          budgetSummary={budgetSummaryQuery.data}
          isLoading={
            monthlySummaryQuery.isLoading ||
            categorySummaryQuery.isLoading ||
            trendsQuery.isLoading
          }
        />
      )}

      {/* Modals */}
      <BudgetFormModal
        open={budgetModalOpen}
        budget={editingBudget}
        onClose={() => setBudgetModalOpen(false)}
        onSubmitCreate={handleCreateBudget}
        onSubmitUpdate={handleUpdateBudget}
        isSubmitting={
          createBudgetMutation.isPending || updateBudgetMutation.isPending
        }
      />

      <CategoryAllocationModal
        open={allocationModalOpen}
        budget={allocationBudget}
        existingAllocation={editingAllocation}
        onClose={() => setAllocationModalOpen(false)}
        onAdd={handleAddCategory}
        onUpdate={handleUpdateCategory}
        isSubmitting={
          addCategoryMutation.isPending || updateCategoryMutation.isPending
        }
      />

      <ExpenseFormModal
        open={expenseModalOpen}
        expense={editingExpense}
        budgets={allBudgets}
        defaultBudgetId={effectiveSelectedBudgetId}
        onClose={() => setExpenseModalOpen(false)}
        onSubmitCreate={handleCreateExpense}
        onSubmitUpdate={handleUpdateExpense}
        isSubmitting={
          createExpenseMutation.isPending || updateExpenseMutation.isPending
        }
      />
    </div>
  );
}

export default BudgetPage;