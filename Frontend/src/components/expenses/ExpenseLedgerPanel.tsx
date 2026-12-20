import { useState } from "react";
import { Edit3, Filter, RotateCcw, Trash2 } from "lucide-react";

import { formatCurrency, type BudgetResponse } from "../types/budget.types";
import {
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_CATEGORY_TYPES,
  PAYMENT_METHOD_LABELS,
  type ExpenseCategoryType,
  type ExpenseFilterRequest,
  type ExpenseResponse,
} from "../types/expense.types";

interface ExpenseLedgerPanelProps {
  expenses: ExpenseResponse[];
  budgets: BudgetResponse[];
  filter: ExpenseFilterRequest;
  isLoading: boolean;
  onFilterChange: (next: ExpenseFilterRequest) => void;
  onEditExpense: (expense: ExpenseResponse) => void;
  onDeleteExpense: (expense: ExpenseResponse) => void;
}

export function ExpenseLedgerPanel({
  expenses,
  budgets,
  filter,
  isLoading,
  onFilterChange,
  onEditExpense,
  onDeleteExpense,
}: ExpenseLedgerPanelProps) {
  const [showFilters, setShowFilters] = useState(false);

  const budgetNameById = new Map<number, string>();
  for (const b of budgets) {
    budgetNameById.set(b.id, b.name);
  }

  const hasActiveFilters = Boolean(
    filter.startDate ||
      filter.endDate ||
      filter.category ||
      filter.budgetId ||
      filter.currency
  );

  const totalDisplayed = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );
  const displayCurrency =
    filter.currency || expenses[0]?.currency || budgets[0]?.currency || "INR";

  const resetFilters = () => {
    onFilterChange({});
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Expense Ledger</h2>
          <p className="text-sm text-slate-400">
            {expenses.length} transaction{expenses.length === 1 ? "" : "s"}{" "}
            shown · Total {formatCurrency(totalDisplayed, displayCurrency)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
              showFilters || hasActiveFilters
                ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Filter className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {(showFilters || hasActiveFilters) && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Start Date
            </label>
            <input
              type="date"
              value={filter.startDate ?? ""}
              onChange={(e) =>
                onFilterChange({
                  ...filter,
                  startDate: e.target.value || undefined,
                })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              End Date
            </label>
            <input
              type="date"
              value={filter.endDate ?? ""}
              onChange={(e) =>
                onFilterChange({
                  ...filter,
                  endDate: e.target.value || undefined,
                })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Category
            </label>
            <select
              value={filter.category ?? ""}
              onChange={(e) =>
                onFilterChange({
                  ...filter,
                  category: (e.target.value || undefined) as
                    | ExpenseCategoryType
                    | undefined,
                })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="">All Categories</option>
              {EXPENSE_CATEGORY_TYPES.map((cat) => (
                <option key={cat} value={cat}>
                  {EXPENSE_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Budget
            </label>
            <select
              value={filter.budgetId ?? ""}
              onChange={(e) =>
                onFilterChange({
                  ...filter,
                  budgetId: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="">All Budgets</option>
              {budgets.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">
              Currency
            </label>
            <input
              type="text"
              maxLength={3}
              placeholder="INR"
              value={filter.currency ?? ""}
              onChange={(e) =>
                onFilterChange({
                  ...filter,
                  currency: e.target.value.toUpperCase() || undefined,
                })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm uppercase text-white placeholder-slate-500"
            />
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-14 animate-pulse rounded-xl border border-slate-800 bg-slate-900/70"
            />
          ))}
        </div>
      ) : expenses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-10 text-center">
          <p className="text-base font-medium text-slate-200">
            No expenses match the current view.
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Log a new expense or clear your active filters.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/90">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Expense</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Budget</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {expenses.map((expense) => (
                <tr
                  key={expense.id}
                  className="transition hover:bg-slate-800/35"
                >
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-300">
                    {expense.expenseDate}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-white">{expense.title}</p>
                    {(expense.merchant || expense.description) && (
                      <p className="line-clamp-1 text-xs text-slate-400">
                        {[expense.merchant, expense.description]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200">
                      {EXPENSE_CATEGORY_LABELS[expense.category]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-300">
                    {expense.budgetId != null
                      ? (budgetNameById.get(expense.budgetId) ??
                        `Budget #${expense.budgetId}`)
                      : "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-400">
                    {expense.paymentMethod
                      ? PAYMENT_METHOD_LABELS[expense.paymentMethod]
                      : "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-white">
                    {formatCurrency(expense.amount, expense.currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditExpense(expense)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                        title="Edit expense"
                        aria-label={`Edit ${expense.title}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(expense)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                        title="Delete expense"
                        aria-label={`Delete ${expense.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}