import { useState } from "react";
import { Plus } from "lucide-react";

import { GoalFormModal } from "../goals/GoalFormModal";
import { GoalOverviewPanel } from "../goals/GoalOverviewPanel";
import {
  GOAL_TYPE_LABELS,
  type GoalRequest,
  type GoalResponse,
  type GoalStatus,
} from "../types/goal.types";
import {
  useCreateGoal,
  useDeleteGoal,
  useMyGoals,
  useUpdateGoal,
  useUpdateGoalStatus,
} from "../../hooks/useGoals";

type StatusFilter = "ACTIVE" | "ALL" | "COMPLETED" | "CANCELLED";

export function GoalsPage() {
  const [filter, setFilter] = useState<StatusFilter>("ACTIVE");
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalResponse | null>(null);

  const goalsQuery = useMyGoals();
  const createMutation = useCreateGoal();
  const updateMutation = useUpdateGoal();
  const statusMutation = useUpdateGoalStatus();
  const deleteMutation = useDeleteGoal();

  const goals = goalsQuery.data ?? [];
  const activeGoals = goals.filter((g) => g.status === "ACTIVE");
  const completedGoals = goals.filter((g) => g.status === "COMPLETED");
  const cancelledGoals = goals.filter((g) => g.status === "CANCELLED");

  const visibleGoals =
    filter === "ACTIVE"
      ? activeGoals
      : filter === "COMPLETED"
        ? completedGoals
        : filter === "CANCELLED"
          ? cancelledGoals
          : goals;

  const avgCalories =
    activeGoals.length > 0
      ? Math.round(
          activeGoals.reduce((sum, g) => sum + (g.targetCalories ?? 0), 0) /
            activeGoals.length
        )
      : 0;

  const latestActiveGoal = activeGoals[0];

  const handleCreate = async (payload: GoalRequest) => {
    await createMutation.mutateAsync(payload);
  };

  const handleUpdate = async (id: number, payload: GoalRequest) => {
    await updateMutation.mutateAsync({ id, payload });
  };

  const handleStatusChange = async (goal: GoalResponse, status: GoalStatus) => {
    await statusMutation.mutateAsync({ id: goal.id, status });
  };

  const handleDelete = async (goal: GoalResponse) => {
    if (!window.confirm(`Delete Goal #${goal.id}?`)) return;
    await deleteMutation.mutateAsync(goal.id);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Goals
          </h1>
          <p className="text-sm text-slate-400">
            Manage fitness goals, nutrition targets, deadlines, and statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingGoal(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          New Goal
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Active Goals
          </p>
          <p className="mt-2 text-2xl font-bold text-white">
            {activeGoals.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {latestActiveGoal
              ? `Latest: ${GOAL_TYPE_LABELS[latestActiveGoal.goalType]}`
              : "No active goal set"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Avg Active Calorie Target
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-400">
            {avgCalories > 0 ? `${avgCalories} kcal` : "—"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Across active goals with calorie targets
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Completed Goals
          </p>
          <p className="mt-2 text-2xl font-bold text-sky-400">
            {completedGoals.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {cancelledGoals.length} cancelled
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {(
          [
            ["ACTIVE", "Active"],
            ["ALL", "All Goals"],
            ["COMPLETED", "Completed"],
            ["CANCELLED", "Cancelled"],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              filter === tab
                ? "bg-emerald-500 text-slate-950"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <GoalOverviewPanel
        goals={visibleGoals}
        isLoading={goalsQuery.isLoading}
        onEdit={(goal) => {
          setEditingGoal(goal);
          setFormOpen(true);
        }}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />

      <GoalFormModal
        open={formOpen}
        goal={editingGoal}
        onClose={() => setFormOpen(false)}
        onSubmitCreate={handleCreate}
        onSubmitUpdate={handleUpdate}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}

export default GoalsPage;