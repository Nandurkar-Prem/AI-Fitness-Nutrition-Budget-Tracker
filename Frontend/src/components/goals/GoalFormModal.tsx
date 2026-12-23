import { useState } from "react";
import { X } from "lucide-react";

import {
  GOAL_TYPE_LABELS,
  GOAL_TYPES,
  type GoalRequest,
  type GoalResponse,
  type GoalType,
} from "../types/goal.types";

interface GoalFormModalProps {
  open: boolean;
  goal?: GoalResponse | null;
  onClose: () => void;
  onSubmitCreate: (payload: GoalRequest) => Promise<void> | void;
  onSubmitUpdate: (id: number, payload: GoalRequest) => Promise<void> | void;
  isSubmitting?: boolean;
}

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function GoalFormInner({
  goal,
  onClose,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting = false,
}: Omit<GoalFormModalProps, "open">) {
  const isEditing = Boolean(goal);
  const today = todayIsoDate();

  const [goalType, setGoalType] = useState<GoalType>(
    goal?.goalType ?? "WEIGHT_LOSS"
  );
  const [targetWeight, setTargetWeight] = useState(
    goal?.targetWeight != null ? String(goal.targetWeight) : ""
  );
  const [targetCalories, setTargetCalories] = useState(
    goal?.targetCalories != null ? String(goal.targetCalories) : ""
  );
  const [targetProtein, setTargetProtein] = useState(
    goal?.targetProtein != null ? String(goal.targetProtein) : ""
  );
  const [targetDate, setTargetDate] = useState(goal?.targetDate ?? today);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedWeight =
      targetWeight.trim() !== "" ? Number(targetWeight) : null;
    const parsedCalories =
      targetCalories.trim() !== "" ? Number(targetCalories) : null;
    const parsedProtein =
      targetProtein.trim() !== "" ? Number(targetProtein) : null;

    if (parsedWeight !== null && (!Number.isFinite(parsedWeight) || parsedWeight <= 0)) {
      return setError("Target weight must be greater than 0.");
    }
    if (
      parsedCalories !== null &&
      (!Number.isInteger(parsedCalories) || parsedCalories <= 0)
    ) {
      return setError("Target calories must be a positive whole number.");
    }
    if (parsedProtein !== null && (!Number.isFinite(parsedProtein) || parsedProtein < 0)) {
      return setError("Target protein cannot be negative.");
    }
    if (targetDate && targetDate < today) {
      return setError("Target date cannot be in the past.");
    }

    const payload: GoalRequest = {
      goalType,
      targetWeight: parsedWeight,
      targetCalories: parsedCalories,
      targetProtein: parsedProtein,
      targetDate: targetDate || null,
    };

    try {
      if (isEditing && goal) {
        await onSubmitUpdate(goal.id, payload);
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
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              {isEditing ? `Edit Goal #${goal?.id}` : "Create Goal"}
            </h2>
            <p className="text-sm text-slate-400">
              {isEditing
                ? "Update targets or deadline for this goal."
                : "Set a fitness goal with optional weight, calorie, and protein targets."}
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Goal Type
              </label>
              <select
                value={goalType}
                onChange={(e) => setGoalType(e.target.value as GoalType)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                {GOAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {GOAL_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Target Date
              </label>
              <input
                type="date"
                min={today}
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Target Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={targetWeight}
                onChange={(e) => setTargetWeight(e.target.value)}
                placeholder="e.g. 72.5"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Target Calories
              </label>
              <input
                type="number"
                step="1"
                min="1"
                value={targetCalories}
                onChange={(e) => setTargetCalories(e.target.value)}
                placeholder="e.g. 2200"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Target Protein (g)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={targetProtein}
                onChange={(e) => setTargetProtein(e.target.value)}
                placeholder="e.g. 150"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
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
                  ? "Save Changes"
                  : "Create Goal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function GoalFormModal({ open, goal, ...rest }: GoalFormModalProps) {
  if (!open) return null;
  const key = goal ? `edit-${goal.id}-${goal.updatedAt}` : "create";
  return <GoalFormInner key={key} goal={goal} {...rest} />;
}