import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Ban,
  Dumbbell,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";

import {
  useCreateExercise,
  useDeactivateExercise,
  useExercises,
  useUpdateExercise,
} from "../../hooks/useWorkouts";
import {
  DIFFICULTY_LABELS,
  EXERCISE_CATEGORIES,
  EXERCISE_CATEGORY_LABELS,
  type DifficultyLevel,
  type ExerciseCategory,
  type ExerciseResponse,
  type UpsertExerciseRequest,
} from "../types/workout.types";
import { ExerciseFormModal } from "./ExerciseFormModal";

interface ExerciseLibraryPanelProps {
  isAdmin: boolean;
}

const CATEGORY_BADGE_STYLES: Record<ExerciseCategory, string> = {
  STRENGTH:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  CARDIO: "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300",
  FLEXIBILITY:
    "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  BALANCE:
    "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  SPORTS: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
};

const DIFFICULTY_BADGE_STYLES: Record<DifficultyLevel, string> = {
  BEGINNER:
    "bg-slate-100 text-slate-700 dark:bg-white/[0.08] dark:text-slate-200",
  INTERMEDIATE:
    "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  ADVANCED: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
};

export const ExerciseLibraryPanel: React.FC<ExerciseLibraryPanelProps> = ({
  isAdmin,
}) => {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    ExerciseCategory | "ALL"
  >("ALL");
  // Non-admins are always locked to active exercises (/api/exercises/active)
  const [showInactive, setShowInactive] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] =
    useState<ExerciseResponse | null>(null);
  const [deactivatingId, setDeactivatingId] = useState<number | null>(null);

  const onlyActive = isAdmin ? !showInactive : true;

  const {
    data: exercises = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useExercises({
    onlyActive,
    category: categoryFilter,
  });

  const createExercise = useCreateExercise();
  const updateExercise = useUpdateExercise();
  const deactivateExercise = useDeactivateExercise();

  const filteredExercises = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return exercises;

    return exercises.filter((ex) => {
      const matchesName = ex.name.toLowerCase().includes(q);
      const matchesMuscle = (ex.muscleGroup ?? "").toLowerCase().includes(q);
      const matchesEquipment = (ex.equipment ?? "").toLowerCase().includes(q);
      const matchesDesc = (ex.description ?? "").toLowerCase().includes(q);
      return matchesName || matchesMuscle || matchesEquipment || matchesDesc;
    });
  }, [exercises, search]);

  const openCreateModal = () => {
    if (!isAdmin) return;
    setEditingExercise(null);
    setIsModalOpen(true);
  };

  const openEditModal = (exercise: ExerciseResponse) => {
    if (!isAdmin) return;
    setEditingExercise(exercise);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingExercise(null);
  };

  const handleModalSubmit = async (
    payload: UpsertExerciseRequest,
    editingId?: number
  ) => {
    if (!isAdmin) return;

    try {
      if (editingId !== undefined) {
        await updateExercise.mutateAsync({ exerciseId: editingId, payload });
      } else {
        await createExercise.mutateAsync(payload);
      }
      closeModal();
    } catch {
      // Error toast is handled inside useWorkouts.ts mutation hooks
    }
  };

  const handleDeactivate = async (exercise: ExerciseResponse) => {
    if (!isAdmin || !exercise.active) return;

    const confirmed = window.confirm(
      `Deactivate "${exercise.name}"? Users will no longer be able to add it to new workouts, but past workout logs will stay intact.`
    );
    if (!confirmed) return;

    setDeactivatingId(exercise.id);
    try {
      await deactivateExercise.mutateAsync(exercise.id);
    } finally {
      setDeactivatingId(null);
    }
  };

  const isSubmitting = createExercise.isPending || updateExercise.isPending;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center dark:border-white/[0.08] dark:bg-[#111622]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by exercise, muscle group, or equipment..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as ExerciseCategory | "ALL")
          }
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-200"
        >
          <option value="ALL">All Categories</option>
          {EXERCISE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {EXERCISE_CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>

        {isAdmin && (
          <>
            <div className="flex items-center gap-1 rounded-xl bg-slate-50 p-1 dark:bg-[#0D111A]">
              <button
                type="button"
                onClick={() => setShowInactive(false)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  !showInactive
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                Active
              </button>
              <button
                type="button"
                onClick={() => setShowInactive(true)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  showInactive
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                All
              </button>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              New Exercise
            </button>
          </>
        )}
      </div>

      {/* Admin indicator banner */}
      {isAdmin && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            Admin Mode: You can create, update, and deactivate global catalog
            exercises.
          </span>
        </div>
      )}

      {/* Exercise Cards Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 dark:border-white/[0.08] dark:bg-[#111622]">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white py-12 text-center dark:border-rose-500/25 dark:bg-[#111622]">
          <AlertCircle className="h-8 w-8 text-rose-500" />
          <p className="mt-2.5 text-base font-semibold text-slate-900 dark:text-white">
            Could not load exercises
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {error instanceof Error
              ? error.message
              : "Check your server connection and try again."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      ) : filteredExercises.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-white/10 dark:bg-[#111622]">
          <Dumbbell className="h-9 w-9 text-slate-400" />
          <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
            No matching exercises
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? "Try adjusting your filters or add a new exercise to the catalog."
              : "Try clearing your search or switching categories."}
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              <Plus className="h-4 w-4" />
              Add First Exercise
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredExercises.map((exercise) => {
            const isDeactivating = deactivatingId === exercise.id;

            return (
              <div
                key={exercise.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-xs transition dark:bg-[#111622] ${
                  exercise.active
                    ? "border-slate-200 hover:border-emerald-500/40 hover:shadow-md dark:border-white/[0.08] dark:hover:border-emerald-500/40"
                    : "border-slate-200/70 opacity-70 dark:border-white/[0.05]"
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold leading-snug text-slate-900 dark:text-white">
                      {exercise.name}
                    </h3>
                    <span
                      className={`shrink-0 rounded-lg px-3 py-1 text-xs font-semibold ${
                        CATEGORY_BADGE_STYLES[exercise.category]
                      }`}
                    >
                      {EXERCISE_CATEGORY_LABELS[exercise.category]}
                    </span>
                  </div>

                  {/* Metadata pills */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    {exercise.muscleGroup && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                        {exercise.muscleGroup}
                      </span>
                    )}
                    {exercise.equipment && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                        {exercise.equipment}
                      </span>
                    )}
                    {exercise.difficultyLevel && (
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          DIFFICULTY_BADGE_STYLES[exercise.difficultyLevel]
                        }`}
                      >
                        {DIFFICULTY_LABELS[exercise.difficultyLevel]}
                      </span>
                    )}
                    {!exercise.active && (
                      <span className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-500">
                        Inactive
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  {exercise.description && (
                    <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {exercise.description}
                    </p>
                  )}
                </div>

                {/* Admin-only actions */}
                {isAdmin && (
                  <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => openEditModal(exercise)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-500/40 hover:text-emerald-600 dark:border-white/[0.08] dark:text-slate-200 dark:hover:text-emerald-400"
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </button>

                    {exercise.active && (
                      <button
                        type="button"
                        disabled={isDeactivating}
                        onClick={() => handleDeactivate(exercise)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-rose-600 transition hover:border-rose-300 hover:bg-rose-50 disabled:opacity-50 dark:border-white/[0.08] dark:text-rose-400 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/10"
                      >
                        {isDeactivating ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Ban className="h-4 w-4" />
                        )}
                        Deactivate
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Create / Edit Modal */}
      {isAdmin && (
        <ExerciseFormModal
          isOpen={isModalOpen}
          editingExercise={editingExercise}
          isSubmitting={isSubmitting}
          onClose={closeModal}
          onSubmit={handleModalSubmit}
        />
      )}
    </div>
  );
};