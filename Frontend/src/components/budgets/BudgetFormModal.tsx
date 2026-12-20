import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";

import {
  BUDGET_CATEGORY_LABELS,
  BUDGET_CATEGORY_TYPES,
  BUDGET_PERIOD_LABELS,
  BUDGET_PERIODS,
  type BudgetCategoryRequest,
  type BudgetCategoryType,
  type BudgetPeriod,
  type BudgetResponse,
  type CreateBudgetRequest,
  type UpdateBudgetRequest,
} from "../types/budget.types";

interface BudgetFormModalProps {
  open: boolean;
  budget?: BudgetResponse | null;
  onClose: () => void;
  onSubmitCreate: (payload: CreateBudgetRequest) => Promise<void> | void;
  onSubmitUpdate: (
    budgetId: number,
    payload: UpdateBudgetRequest
  ) => Promise<void> | void;
  isSubmitting?: boolean;
}

interface InnerFormProps {
  budget?: BudgetResponse | null;
  onClose: () => void;
  onSubmitCreate: (payload: CreateBudgetRequest) => Promise<void> | void;
  onSubmitUpdate: (
    budgetId: number,
    payload: UpdateBudgetRequest
  ) => Promise<void> | void;
  isSubmitting?: boolean;
}

function defaultStartDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

function defaultEndDate(): string {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const y = lastDay.getFullYear();
  const m = String(lastDay.getMonth() + 1).padStart(2, "0");
  const d = String(lastDay.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function BudgetFormInner({
  budget,
  onClose,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting = false,
}: InnerFormProps) {
  const isEditing = Boolean(budget);

  const [name, setName] = useState(budget?.name ?? "");
  const [description, setDescription] = useState(budget?.description ?? "");
  const [totalAmount, setTotalAmount] = useState(
    budget ? String(budget.totalAmount) : ""
  );
  const [currency, setCurrency] = useState(budget?.currency ?? "INR");
  const [budgetPeriod, setBudgetPeriod] = useState<BudgetPeriod>(
    budget?.budgetPeriod ?? "MONTHLY"
  );
  const [startDate, setStartDate] = useState(
    budget?.startDate ?? defaultStartDate()
  );
  const [endDate, setEndDate] = useState(budget?.endDate ?? defaultEndDate());

  const [initialCategories, setInitialCategories] = useState<
    Array<{ category: BudgetCategoryType; allocatedAmount: string }>
  >([]);
  const [error, setError] = useState<string | null>(null);

  const handleAddCategoryRow = () => {
    const used = new Set(initialCategories.map((c) => c.category));
    const nextCategory =
      BUDGET_CATEGORY_TYPES.find((c) => !used.has(c)) ?? "OTHER";
    setInitialCategories((prev) => [
      ...prev,
      { category: nextCategory, allocatedAmount: "" },
    ]);
  };

  const handleRemoveCategoryRow = (index: number) => {
    setInitialCategories((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCategoryRowChange = (
    index: number,
    field: "category" | "allocatedAmount",
    value: string
  ) => {
    setInitialCategories((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const numericTotal = Number(totalAmount);
    const normalizedCurrency = currency.trim().toUpperCase();

    if (!trimmedName) {
      setError("Budget name is required.");
      return;
    }
    if (!Number.isFinite(numericTotal) || numericTotal <= 0) {
      setError("Total budget amount must be greater than 0.");
      return;
    }
    if (!/^[A-Z]{3}$/.test(normalizedCurrency)) {
      setError("Currency must be a 3-letter code (e.g. INR).");
      return;
    }
    if (!startDate || !endDate || endDate < startDate) {
      setError("End date must be on or after start date.");
      return;
    }

    const basePayload = {
      name: trimmedName,
      description: description.trim() || undefined,
      totalAmount: numericTotal,
      currency: normalizedCurrency,
      budgetPeriod,
      startDate,
      endDate,
    };

    try {
      if (isEditing && budget) {
        await onSubmitUpdate(budget.id, basePayload);
      } else {
        const categories: BudgetCategoryRequest[] = [];
        for (const row of initialCategories) {
          const amt = Number(row.allocatedAmount);
          if (!Number.isFinite(amt) || amt <= 0) {
            setError(
              `Enter a valid allocation greater than 0 for ${BUDGET_CATEGORY_LABELS[row.category]}.`
            );
            return;
          }
          categories.push({ category: row.category, allocatedAmount: amt });
        }

        const createPayload: CreateBudgetRequest = {
          ...basePayload,
          categories: categories.length > 0 ? categories : undefined,
        };
        await onSubmitCreate(createPayload);
      }
      onClose();
    } catch {
      // Toast error is already handled by mutation hook
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              {isEditing ? "Edit Budget" : "Create Budget"}
            </h2>
            <p className="text-sm text-slate-400">
              {isEditing
                ? "Update budget limits, period, or dates."
                : "Set a target budget and optionally allocate categories."}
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
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Budget Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. December Fitness & Nutrition"
              maxLength={100}
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Total Amount
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                placeholder="15000"
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Currency
              </label>
              <input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                maxLength={3}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm uppercase text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Period
              </label>
              <select
                value={budgetPeriod}
                onChange={(e) => setBudgetPeriod(e.target.value as BudgetPeriod)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                {BUDGET_PERIODS.map((period) => (
                  <option key={period} value={period}>
                    {BUDGET_PERIOD_LABELS[period]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              maxLength={500}
              placeholder="Gym renewal, whey protein, meal prep..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {!isEditing && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-200">
                  Initial Category Allocations
                </span>
                <button
                  type="button"
                  onClick={handleAddCategoryRow}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:border-emerald-500/50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Category
                </button>
              </div>

              {initialCategories.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Optional. You can also add or adjust category limits later.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {initialCategories.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <select
                        value={row.category}
                        onChange={(e) =>
                          handleCategoryRowChange(
                            idx,
                            "category",
                            e.target.value
                          )
                        }
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                      >
                        {BUDGET_CATEGORY_TYPES.map((cat) => (
                          <option key={cat} value={cat}>
                            {BUDGET_CATEGORY_LABELS[cat]}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={row.allocatedAmount}
                        onChange={(e) =>
                          handleCategoryRowChange(
                            idx,
                            "allocatedAmount",
                            e.target.value
                          )
                        }
                        placeholder="Amount"
                        className="w-32 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveCategoryRow(idx)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                        aria-label="Remove category row"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Budget"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function BudgetFormModal({ open, budget, ...rest }: BudgetFormModalProps) {
  if (!open) return null;
  const formKey = budget ? `edit-${budget.id}-${budget.updatedAt}` : "create";
  return <BudgetFormInner key={formKey} budget={budget} {...rest} />;
}