import { useState } from "react";
import { X } from "lucide-react";

import {
  BUDGET_CATEGORY_LABELS,
  BUDGET_CATEGORY_TYPES,
  formatCurrency,
  type BudgetCategoryRequest,
  type BudgetCategoryResponse,
  type BudgetCategoryType,
  type BudgetResponse,
} from "../types/budget.types";

interface CategoryAllocationModalProps {
  open: boolean;
  budget: BudgetResponse | null;
  existingAllocation?: BudgetCategoryResponse | null;
  onClose: () => void;
  onAdd: (budgetId: number, payload: BudgetCategoryRequest) => Promise<void> | void;
  onUpdate: (
    budgetId: number,
    category: BudgetCategoryType,
    payload: BudgetCategoryRequest
  ) => Promise<void> | void;
  isSubmitting?: boolean;
}

interface InnerProps {
  budget: BudgetResponse;
  existingAllocation?: BudgetCategoryResponse | null;
  onClose: () => void;
  onAdd: (budgetId: number, payload: BudgetCategoryRequest) => Promise<void> | void;
  onUpdate: (
    budgetId: number,
    category: BudgetCategoryType,
    payload: BudgetCategoryRequest
  ) => Promise<void> | void;
  isSubmitting?: boolean;
}

function CategoryAllocationInner({
  budget,
  existingAllocation,
  onClose,
  onAdd,
  onUpdate,
  isSubmitting = false,
}: InnerProps) {
  const isEditing = Boolean(existingAllocation);

  const usedCategories = new Set(budget.categories.map((c) => c.category));
  const firstUnused =
    BUDGET_CATEGORY_TYPES.find((c) => !usedCategories.has(c)) ?? "OTHER";

  const [category, setCategory] = useState<BudgetCategoryType>(
    existingAllocation?.category ?? firstUnused
  );
  const [allocatedAmount, setAllocatedAmount] = useState(
    existingAllocation ? String(existingAllocation.allocatedAmount) : ""
  );
  const [error, setError] = useState<string | null>(null);

  const currentAllocatedSum = budget.categories.reduce(
    (sum, item) => sum + Number(item.allocatedAmount || 0),
    0
  );
  const adjustedSum =
    currentAllocatedSum -
    (existingAllocation ? Number(existingAllocation.allocatedAmount || 0) : 0) +
    (Number(allocatedAmount) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amount = Number(allocatedAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Allocated amount must be greater than 0.");
      return;
    }

    const payload: BudgetCategoryRequest = {
      category,
      allocatedAmount: amount,
    };

    try {
      if (isEditing && existingAllocation) {
        await onUpdate(budget.id, existingAllocation.category, payload);
      } else {
        await onAdd(budget.id, payload);
      }
      onClose();
    } catch {
      // Toast error is handled by mutation hook
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {isEditing ? "Edit Category Allocation" : "Add Category Allocation"}
            </h2>
            <p className="text-xs text-slate-400">
              Budget: {budget.name} ({formatCurrency(budget.totalAmount, budget.currency)})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Category
            </label>
            <select
              value={category}
              disabled={isEditing}
              onChange={(e) => setCategory(e.target.value as BudgetCategoryType)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white disabled:opacity-60 focus:border-emerald-500 focus:outline-none"
            >
              {BUDGET_CATEGORY_TYPES.map((cat) => (
                <option
                  key={cat}
                  value={cat}
                  disabled={!isEditing && usedCategories.has(cat)}
                >
                  {BUDGET_CATEGORY_LABELS[cat]}
                  {!isEditing && usedCategories.has(cat) ? " (already added)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Allocated Amount ({budget.currency})
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={allocatedAmount}
              onChange={(e) => setAllocatedAmount(e.target.value)}
              placeholder="3000"
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Projected allocations total</span>
              <span
                className={
                  adjustedSum > budget.totalAmount
                    ? "font-semibold text-amber-400"
                    : "font-semibold text-slate-200"
                }
              >
                {formatCurrency(adjustedSum, budget.currency)}
              </span>
            </div>
            {adjustedSum > budget.totalAmount && (
              <p className="mt-1 text-amber-400/90">
                Exceeds total budget by{" "}
                {formatCurrency(adjustedSum - budget.totalAmount, budget.currency)}.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : isEditing ? "Update" : "Add Allocation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CategoryAllocationModal({
  open,
  budget,
  existingAllocation,
  ...rest
}: CategoryAllocationModalProps) {
  if (!open || !budget) return null;
  const key = existingAllocation
    ? `edit-${budget.id}-${existingAllocation.category}-${existingAllocation.allocatedAmount}`
    : `add-${budget.id}-${budget.categories.length}`;
  return (
    <CategoryAllocationInner
      key={key}
      budget={budget}
      existingAllocation={existingAllocation}
      {...rest}
    />
  );
}