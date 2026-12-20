import { useState } from "react";
import { X } from "lucide-react";

import { formatCurrency, type BudgetResponse } from "../types/budget.types";
import {
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_CATEGORY_TYPES,
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHODS,
  type CreateExpenseRequest,
  type ExpenseCategoryType,
  type ExpenseResponse,
  type PaymentMethod,
  type UpdateExpenseRequest,
} from "../types/expense.types";

interface ExpenseFormModalProps {
  open: boolean;
  expense?: ExpenseResponse | null;
  budgets: BudgetResponse[];
  defaultBudgetId?: number | null;
  onClose: () => void;
  onSubmitCreate: (payload: CreateExpenseRequest) => Promise<void> | void;
  onSubmitUpdate: (
    expenseId: number,
    payload: UpdateExpenseRequest
  ) => Promise<void> | void;
  isSubmitting?: boolean;
}

interface InnerFormProps {
  expense?: ExpenseResponse | null;
  budgets: BudgetResponse[];
  defaultBudgetId?: number | null;
  onClose: () => void;
  onSubmitCreate: (payload: CreateExpenseRequest) => Promise<void> | void;
  onSubmitUpdate: (
    expenseId: number,
    payload: UpdateExpenseRequest
  ) => Promise<void> | void;
  isSubmitting?: boolean;
}

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function ExpenseFormInner({
  expense,
  budgets,
  defaultBudgetId,
  onClose,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting = false,
}: InnerFormProps) {
  const isEditing = Boolean(expense);

  const [title, setTitle] = useState(expense?.title ?? "");
  const [category, setCategory] = useState<ExpenseCategoryType>(
    expense?.category ?? "FOOD"
  );
  const [amount, setAmount] = useState(expense ? String(expense.amount) : "");
  const [currency, setCurrency] = useState(expense?.currency ?? "INR");
  const [expenseDate, setExpenseDate] = useState(
    expense?.expenseDate ?? todayIsoDate()
  );
  const [merchant, setMerchant] = useState(expense?.merchant ?? "");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | "">(
    expense?.paymentMethod ?? "UPI"
  );
  const [budgetId, setBudgetId] = useState<string>(
    expense?.budgetId != null
      ? String(expense.budgetId)
      : defaultBudgetId != null
        ? String(defaultBudgetId)
        : ""
  );
  const [description, setDescription] = useState(expense?.description ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);
    const normalizedCurrency = currency.trim().toUpperCase();

    if (!trimmedTitle) {
      setError("Expense title is required.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount < 0.01) {
      setError("Expense amount must be at least 0.01.");
      return;
    }
    if (!/^[A-Z]{3}$/.test(normalizedCurrency)) {
      setError("Currency must be a 3-letter uppercase code (e.g. INR).");
      return;
    }
    if (!expenseDate) {
      setError("Expense date is required.");
      return;
    }

    const parsedBudgetId = budgetId ? Number(budgetId) : null;

    const payload: CreateExpenseRequest = {
      category,
      title: trimmedTitle,
      description: description.trim() || null,
      amount: numericAmount,
      currency: normalizedCurrency,
      expenseDate,
      merchant: merchant.trim() || null,
      paymentMethod: paymentMethod || null,
      budgetId:
        parsedBudgetId && Number.isFinite(parsedBudgetId) && parsedBudgetId > 0
          ? parsedBudgetId
          : null,
    };

    try {
      if (isEditing && expense) {
        await onSubmitUpdate(expense.id, payload);
      } else {
        await onSubmitCreate(payload);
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
              {isEditing ? "Edit Expense" : "Log Expense"}
            </h2>
            <p className="text-sm text-slate-400">
              {isEditing
                ? "Update transaction details or budget linkage."
                : "Record a fitness, nutrition, or general expense."}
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
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Whey Isolate 2kg"
              maxLength={150}
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ExpenseCategoryType)
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                {EXPENSE_CATEGORY_TYPES.map((cat) => (
                  <option key={cat} value={cat}>
                    {EXPENSE_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Linked Budget (Optional)
              </label>
              <select
                value={budgetId}
                onChange={(e) => setBudgetId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Unlinked / General</option>
                {budgets.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({formatCurrency(b.totalAmount, b.currency)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Amount
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="2499"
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
                Date
              </label>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as PaymentMethod | "")
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Not specified</option>
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {PAYMENT_METHOD_LABELS[method]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Merchant
              </label>
              <input
                type="text"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                placeholder="e.g. HealthKart"
                maxLength={150}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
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
              placeholder="Notes, flavor, invoice ref..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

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
                  ? "Update Expense"
                  : "Log Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ExpenseFormModal({
  open,
  expense,
  defaultBudgetId,
  ...rest
}: ExpenseFormModalProps) {
  if (!open) return null;
  const key = expense
    ? `edit-${expense.id}-${expense.updatedAt}`
    : `create-${defaultBudgetId ?? "none"}`;
  return (
    <ExpenseFormInner
      key={key}
      expense={expense}
      defaultBudgetId={defaultBudgetId}
      {...rest}
    />
  );
}