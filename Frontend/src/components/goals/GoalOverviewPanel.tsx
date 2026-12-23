import { CheckCircle2, Edit3, Target, Trash2 } from "lucide-react";

import {
  GOAL_STATUS_LABELS,
  GOAL_STATUSES,
  GOAL_TYPE_LABELS,
  type GoalResponse,
  type GoalStatus,
} from "../types/goal.types";

interface GoalOverviewPanelProps {
  goals: GoalResponse[];
  isLoading: boolean;
  onEdit: (goal: GoalResponse) => void;
  onStatusChange: (goal: GoalResponse, status: GoalStatus) => void;
  onDelete: (goal: GoalResponse) => void;
}

const STATUS_BADGE: Record<GoalStatus, string> = {
  ACTIVE: "bg-emerald-500/15 text-emerald-300",
  COMPLETED: "bg-sky-500/15 text-sky-300",
  CANCELLED: "bg-slate-800 text-slate-400",
};

export function GoalOverviewPanel({
  goals,
  isLoading,
  onEdit,
  onStatusChange,
  onDelete,
}: GoalOverviewPanelProps) {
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

  if (goals.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-10 text-center">
        <Target className="mx-auto mb-2 h-8 w-8 text-slate-500" />
        <p className="text-base font-medium text-slate-200">
          No goals in this view.
        </p>
        <p className="mt-1 text-sm text-slate-400">
          Create a goal to track target weight, calories, protein, or deadlines.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {goals.map((goal) => (
        <div
          key={goal.id}
          className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-white">
                  {GOAL_TYPE_LABELS[goal.goalType]}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[goal.status]}`}
                >
                  {GOAL_STATUS_LABELS[goal.status]}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Goal #{goal.id} ·{" "}
                {goal.targetDate ? `Target ${goal.targetDate}` : "No target date"}
              </p>
            </div>

            <div className="flex items-center gap-1">
              {goal.status !== "COMPLETED" && (
                <button
                  type="button"
                  onClick={() => onStatusChange(goal, "COMPLETED")}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-sky-400"
                  title="Mark completed"
                  aria-label={`Complete goal ${goal.id}`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onEdit(goal)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                title="Edit goal"
                aria-label={`Edit goal ${goal.id}`}
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(goal)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                title="Delete goal"
                aria-label={`Delete goal ${goal.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-xs">
            <div>
              <dt className="text-slate-400">Target Weight</dt>
              <dd className="mt-0.5 font-semibold text-white">
                {goal.targetWeight != null ? `${goal.targetWeight} kg` : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Calories</dt>
              <dd className="mt-0.5 font-semibold text-white">
                {goal.targetCalories != null
                  ? `${goal.targetCalories} kcal`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Protein</dt>
              <dd className="mt-0.5 font-semibold text-white">
                {goal.targetProtein != null ? `${goal.targetProtein} g` : "—"}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
            <label className="flex items-center gap-2">
              <span>Status</span>
              <select
                value={goal.status}
                onChange={(e) =>
                  onStatusChange(goal, e.target.value as GoalStatus)
                }
                aria-label={`Status for goal ${goal.id}`}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
              >
                {GOAL_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {GOAL_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </label>

            <span>
              Updated {new Date(goal.updatedAt).toLocaleDateString("en-IN")}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}