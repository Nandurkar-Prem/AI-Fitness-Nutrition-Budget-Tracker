import { useState } from "react";
import {
    AlertTriangle,
    Calendar,
    Edit3,
    Plus,
    Power,
    Trash2,
} from "lucide-react";

import {
    BUDGET_CATEGORY_LABELS,
    BUDGET_PERIOD_LABELS,
    formatCurrency,
    type BudgetCategoryResponse,
    type BudgetCategoryType,
    type BudgetResponse,
} from "../types/budget.types";
import type {
    BudgetCategorySpendingResponse,
    ExpenseCategoryType
} from "../types/expense.types";

interface BudgetOverviewPanelProps {
    activeBudgets: BudgetResponse[];
    allBudgets: BudgetResponse[];
    selectedBudgetId: number | null;
    categorySpending: BudgetCategorySpendingResponse[];
    isLoading: boolean;
    onSelectBudget: (budgetId: number) => void;
    onEditBudget: (budget: BudgetResponse) => void;
    onDeactivateBudget: (budget: BudgetResponse) => void;
    onOpenAddCategory: (budget: BudgetResponse) => void;
    onOpenEditCategory: (
        budget: BudgetResponse,
        allocation: BudgetCategoryResponse
    ) => void;
    onRemoveCategory: (
        budgetId: number,
        category: BudgetCategoryType
    ) => void;
}

function progressColor(pct: number, exceeded: boolean): string {
    if (exceeded || pct > 95) return "bg-rose-500";
    if (pct >= 75) return "bg-amber-400";
    return "bg-emerald-500";
}

export function BudgetOverviewPanel({
    activeBudgets,
    allBudgets,
    selectedBudgetId,
    categorySpending,
    isLoading,
    onSelectBudget,
    onEditBudget,
    onDeactivateBudget,
    onOpenAddCategory,
    onOpenEditCategory,
    onRemoveCategory,
}: BudgetOverviewPanelProps) {
    const [showInactive, setShowInactive] = useState(false);
    const budgets = showInactive ? allBudgets : activeBudgets;

    const selectedBudget =
        budgets.find((b) => b.id === selectedBudgetId) ??
        allBudgets.find((b) => b.id === selectedBudgetId) ??
        budgets[0] ??
        null;

    const spendingByCategory = new Map<
        ExpenseCategoryType,
        BudgetCategorySpendingResponse
    >();
    for (const row of categorySpending) {
        spendingByCategory.set(row.category, row);
    }

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[0, 1].map((idx) => (
                    <div
                        key={idx}
                        className="h-44 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
                    />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-white">Your Budgets</h2>
                    <p className="text-sm text-slate-400">
                        Select a budget to inspect category allocations and live expense
                        utilization.
                    </p>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm text-slate-300">
                    <input
                        type="checkbox"
                        checked={showInactive}
                        onChange={(e) => setShowInactive(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-600 accent-emerald-500"
                    />
                    Include inactive budgets
                </label>
            </div>

            {budgets.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-10 text-center">
                    <p className="text-base font-medium text-slate-200">
                        No {showInactive ? "" : "active "}budgets found.
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                        Click &ldquo;+ Create Budget&rdquo; above to set your first target.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {budgets.map((budget) => {
                        const isSelected = selectedBudget?.id === budget.id;
                        const allocatedSum = budget.categories.reduce(
                            (sum, c) => sum + Number(c.allocatedAmount || 0),
                            0
                        );

                        return (
                            <div
                                key={budget.id}
                                onClick={() => onSelectBudget(budget.id)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        onSelectBudget(budget.id);
                                    }
                                }}
                                className={`cursor-pointer rounded-2xl border p-5 transition ${isSelected
                                        ? "border-emerald-500/70 bg-slate-900 ring-1 ring-emerald-500/30"
                                        : "border-slate-800 bg-slate-900/80 hover:border-slate-700"
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-base font-semibold text-white">
                                                {budget.name}
                                            </h3>
                                            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                                                {BUDGET_PERIOD_LABELS[budget.budgetPeriod]}
                                            </span>
                                            {!budget.active && (
                                                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-400">
                                                    Inactive
                                                </span>
                                            )}
                                        </div>
                                        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                                            <Calendar className="h-3.5 w-3.5" />
                                            <span>
                                                {budget.startDate} → {budget.endDate}
                                            </span>
                                        </div>
                                    </div>

                                    <div
                                        className="flex items-center gap-1"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => onEditBudget(budget)}
                                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                                            title="Edit budget"
                                            aria-label={`Edit ${budget.name}`}
                                        >
                                            <Edit3 className="h-4 w-4" />
                                        </button>
                                        {budget.active && (
                                            <button
                                                type="button"
                                                onClick={() => onDeactivateBudget(budget)}
                                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                                                title="Deactivate budget"
                                                aria-label={`Deactivate ${budget.name}`}
                                            >
                                                <Power className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {budget.description && (
                                    <p className="mt-2.5 line-clamp-2 text-sm text-slate-400">
                                        {budget.description}
                                    </p>
                                )}

                                <div className="mt-4 flex items-baseline justify-between border-t border-slate-800/80 pt-3.5">
                                    <div>
                                        <span className="text-xs uppercase tracking-wider text-slate-500">
                                            Total Limit
                                        </span>
                                        <p className="text-xl font-bold text-white">
                                            {formatCurrency(budget.totalAmount, budget.currency)}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-xs uppercase tracking-wider text-slate-500">
                                            Allocated ({budget.categories.length})
                                        </span>
                                        <p className="text-sm font-semibold text-emerald-400">
                                            {formatCurrency(allocatedSum, budget.currency)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {selectedBudget && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="text-base font-semibold text-white">
                                Category Allocations — {selectedBudget.name}
                            </h3>
                            <p className="text-xs text-slate-400">
                                Server-calculated spending breakdown per category.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => onOpenAddCategory(selectedBudget)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-sm font-medium text-emerald-300 ring-1 ring-emerald-500/40 hover:bg-emerald-500/25"
                        >
                            <Plus className="h-4 w-4" />
                            Add Category
                        </button>
                    </div>

                    {selectedBudget.categories.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-slate-800 py-8 text-center text-sm text-slate-400">
                            No category allocations yet. Add one to track category-level
                            utilization.
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {selectedBudget.categories.map((alloc) => {
                                const stats = spendingByCategory.get(alloc.category);
                                const spent = stats ? Number(stats.spentAmount) : 0;
                                const allocated = Number(alloc.allocatedAmount);
                                const pct = stats
                                    ? Number(stats.utilizationPercentage)
                                    : allocated > 0
                                        ? (spent / allocated) * 100
                                        : 0;
                                const exceeded = Boolean(stats?.exceeded) || spent > allocated;
                                const clampedWidth = Math.min(Math.max(pct, 0), 100);

                                return (
                                    <div
                                        key={alloc.id}
                                        className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-white">
                                                        {BUDGET_CATEGORY_LABELS[alloc.category]}
                                                    </span>
                                                    {exceeded && (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-300">
                                                            <AlertTriangle className="h-3 w-3" />
                                                            Exceeded
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    {formatCurrency(spent, selectedBudget.currency)} spent
                                                    of{" "}
                                                    {formatCurrency(allocated, selectedBudget.currency)}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onOpenEditCategory(selectedBudget, alloc)
                                                    }
                                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                                                    title="Edit allocation"
                                                    aria-label={`Edit ${alloc.category} allocation`}
                                                >
                                                    <Edit3 className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onRemoveCategory(selectedBudget.id, alloc.category)
                                                    }
                                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                                                    title="Remove allocation"
                                                    aria-label={`Remove ${alloc.category} allocation`}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                                            <div
                                                className={`h-full rounded-full transition-all ${progressColor(pct, exceeded)}`}
                                                style={{ width: `${clampedWidth}%` }}
                                            />
                                        </div>

                                        <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                                            <span>{pct.toFixed(1)}% used</span>
                                            <span>
                                                {stats
                                                    ? `${formatCurrency(stats.remainingAmount, selectedBudget.currency)} left`
                                                    : `${formatCurrency(Math.max(allocated - spent, 0), selectedBudget.currency)} left`}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}