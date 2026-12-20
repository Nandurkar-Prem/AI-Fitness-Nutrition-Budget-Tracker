import React, { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Dumbbell,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import {
  useAddWorkoutExercise,
  useAddWorkoutSet,
  useDeleteWorkoutSet,
  useExercises,
  useRemoveWorkoutExercise,
  useUpdateWorkoutExercise,
  useUpdateWorkoutSet,
} from "../../hooks/useWorkouts";
import {
  EXERCISE_CATEGORY_LABELS,
  type UpsertWorkoutSetRequest,
  type WorkoutExerciseResponse,
  type WorkoutResponse,
  type WorkoutSetResponse,
} from "../types/workout.types";

interface WorkoutDetailPanelProps {
  workout: WorkoutResponse;
  isDeletingWorkout: boolean;
  onEditWorkout: (workout: WorkoutResponse) => void;
  onDeleteWorkout: (workout: WorkoutResponse) => void;
}

interface SetDraft {
  repetitions: string;
  weight: string;
  durationSeconds: string;
  distance: string;
  notes: string;
}

const EMPTY_SET_DRAFT: SetDraft = {
  repetitions: "",
  weight: "",
  durationSeconds: "",
  distance: "",
  notes: "",
};

const formatDisplayDate = (dateKey: string): string => {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return dateKey;
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatShortTime = (time: string | null | undefined): string => {
  if (!time) return "";
  const [hStr, mStr] = time.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
};

const parseSetDraft = (
  setNumber: number,
  draft: SetDraft
): { payload?: UpsertWorkoutSetRequest; error?: string } => {
  let repetitions: number | null = null;
  if (draft.repetitions.trim() !== "") {
    const val = Number(draft.repetitions);
    if (!Number.isInteger(val) || val <= 0) {
      return { error: "Reps must be a whole number greater than 0." };
    }
    repetitions = val;
  }

  let weight: number | null = null;
  if (draft.weight.trim() !== "") {
    const val = Number(draft.weight);
    if (Number.isNaN(val) || val < 0) {
      return { error: "Weight cannot be negative." };
    }
    weight = val;
  }

  let durationSeconds: number | null = null;
  if (draft.durationSeconds.trim() !== "") {
    const val = Number(draft.durationSeconds);
    if (!Number.isInteger(val) || val <= 0) {
      return { error: "Duration (sec) must be a whole number greater than 0." };
    }
    durationSeconds = val;
  }

  let distance: number | null = null;
  if (draft.distance.trim() !== "") {
    const val = Number(draft.distance);
    if (Number.isNaN(val) || val < 0) {
      return { error: "Distance cannot be negative." };
    }
    distance = val;
  }

  const trimmedNotes = draft.notes.trim();
  if (trimmedNotes.length > 500) {
    return { error: "Set notes cannot exceed 500 characters." };
  }

  if (
    repetitions === null &&
    weight === null &&
    durationSeconds === null &&
    distance === null
  ) {
    return {
      error: "Enter at least one metric (reps, weight, duration, or distance).",
    };
  }

  return {
    payload: {
      setNumber,
      repetitions,
      weight,
      durationSeconds,
      distance,
      notes: trimmedNotes || null,
    },
  };
};

export const WorkoutDetailPanel: React.FC<WorkoutDetailPanelProps> = ({
  workout,
  isDeletingWorkout,
  onEditWorkout,
  onDeleteWorkout,
}) => {
  // Always browse active exercises when attaching to a workout
  const { data: activeExercises = [], isLoading: isLoadingCatalog } =
    useExercises({ onlyActive: true });

  const addExerciseMutation = useAddWorkoutExercise();
  const updateExerciseMutation = useUpdateWorkoutExercise();
  const removeExerciseMutation = useRemoveWorkoutExercise();
  const addSetMutation = useAddWorkoutSet();
  const updateSetMutation = useUpdateWorkoutSet();
  const deleteSetMutation = useDeleteWorkoutSet();

  // Add-exercise bar state
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>("");
  const [newExerciseNotes, setNewExerciseNotes] = useState("");

  // Inline edit exercise notes state
  const [editingExerciseId, setEditingExerciseId] = useState<number | null>(
    null
  );
  const [editingExerciseNotes, setEditingExerciseNotes] = useState("");

  // Per-exercise new-set draft state
  const [setDrafts, setSetDrafts] = useState<Record<number, SetDraft>>({});
  const [setErrors, setSetErrors] = useState<Record<number, string | null>>({});

  // Inline edit existing set state
  const [editingSetKey, setEditingSetKey] = useState<string | null>(null);
  const [editingSetDraft, setEditingSetDraft] =
    useState<SetDraft>(EMPTY_SET_DRAFT);
  const [editingSetError, setEditingSetError] = useState<string | null>(null);

  const sortedExercises = useMemo(
    () =>
      [...(workout.workoutExercises ?? [])].sort(
        (a, b) => a.displayOrder - b.displayOrder
      ),
    [workout.workoutExercises]
  );

  const stats = useMemo(() => {
    let totalSets = 0;
    let totalVolumeKg = 0;

    for (const we of sortedExercises) {
      const sets = we.sets ?? [];
      totalSets += sets.length;
      for (const s of sets) {
        if (s.repetitions && s.weight) {
          totalVolumeKg += Number(s.repetitions) * Number(s.weight);
        }
      }
    }

    return {
      exerciseCount: sortedExercises.length,
      totalSets,
      totalVolumeKg: Math.round(totalVolumeKg),
    };
  }, [sortedExercises]);

  const getDraft = (workoutExerciseId: number): SetDraft =>
    setDrafts[workoutExerciseId] ?? EMPTY_SET_DRAFT;

  const updateDraftField = (
    workoutExerciseId: number,
    field: keyof SetDraft,
    value: string
  ) => {
    setSetDrafts((prev) => ({
      ...prev,
      [workoutExerciseId]: {
        ...(prev[workoutExerciseId] ?? EMPTY_SET_DRAFT),
        [field]: value,
      },
    }));
  };

  const handleAddExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    const exerciseId = Number(selectedExerciseId);
    if (!exerciseId) return;

    const nextOrder =
      sortedExercises.length > 0
        ? Math.max(...sortedExercises.map((ex) => ex.displayOrder)) + 1
        : 0;

    try {
      await addExerciseMutation.mutateAsync({
        workoutId: workout.id,
        payload: {
          exerciseId,
          displayOrder: nextOrder,
          notes: newExerciseNotes.trim() || null,
        },
      });
      setSelectedExerciseId("");
      setNewExerciseNotes("");
    } catch {
      // Error toast handled in useWorkouts
    }
  };

  const handleSaveExerciseNotes = async (we: WorkoutExerciseResponse) => {
    try {
      await updateExerciseMutation.mutateAsync({
        workoutId: workout.id,
        workoutExerciseId: we.id,
        payload: {
          displayOrder: we.displayOrder,
          notes: editingExerciseNotes.trim() || null,
        },
      });
      setEditingExerciseId(null);
    } catch {
      // Error toast handled in useWorkouts
    }
  };

  const handleRemoveExercise = async (we: WorkoutExerciseResponse) => {
    const confirmed = window.confirm(
      `Remove "${we.exercise.name}" and all its sets from this workout?`
    );
    if (!confirmed) return;

    await removeExerciseMutation.mutateAsync({
      workoutId: workout.id,
      workoutExerciseId: we.id,
    });
  };

  const handleAddSet = async (
    e: React.FormEvent,
    we: WorkoutExerciseResponse
  ) => {
    e.preventDefault();
    const draft = getDraft(we.id);
    const existingSets = we.sets ?? [];
    const nextSetNumber =
      existingSets.length > 0
        ? Math.max(...existingSets.map((s) => s.setNumber)) + 1
        : 1;

    const { payload, error } = parseSetDraft(nextSetNumber, draft);
    if (error || !payload) {
      setSetErrors((prev) => ({ ...prev, [we.id]: error ?? "Invalid set." }));
      return;
    }

    setSetErrors((prev) => ({ ...prev, [we.id]: null }));

    try {
      await addSetMutation.mutateAsync({
        workoutId: workout.id,
        workoutExerciseId: we.id,
        payload,
      });
      // Carry forward weight/reps for faster logging, clear notes
      setSetDrafts((prev) => ({
        ...prev,
        [we.id]: { ...draft, notes: "" },
      }));
    } catch {
      // Error toast handled in useWorkouts
    }
  };

  const startEditingSet = (weId: number, set: WorkoutSetResponse) => {
    setEditingSetKey(`${weId}-${set.id}`);
    setEditingSetError(null);
    setEditingSetDraft({
      repetitions: set.repetitions != null ? String(set.repetitions) : "",
      weight: set.weight != null ? String(set.weight) : "",
      durationSeconds:
        set.durationSeconds != null ? String(set.durationSeconds) : "",
      distance: set.distance != null ? String(set.distance) : "",
      notes: set.notes ?? "",
    });
  };

  const handleSaveSet = async (weId: number, set: WorkoutSetResponse) => {
    const { payload, error } = parseSetDraft(set.setNumber, editingSetDraft);
    if (error || !payload) {
      setEditingSetError(error ?? "Invalid set.");
      return;
    }

    setEditingSetError(null);
    try {
      await updateSetMutation.mutateAsync({
        workoutId: workout.id,
        workoutExerciseId: weId,
        setId: set.id,
        payload,
      });
      setEditingSetKey(null);
    } catch {
      // Error toast handled in useWorkouts
    }
  };

  const handleDeleteSet = async (weId: number, setId: number) => {
    await deleteSetMutation.mutateAsync({
      workoutId: workout.id,
      workoutExerciseId: weId,
      setId,
    });
  };

  return (
    <div className="space-y-4">
      {/* Workout Summary Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#111622]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
                <Calendar className="h-4 w-4 text-emerald-500" />
                {formatDisplayDate(workout.workoutDate)}
              </span>

              {(workout.startTime || workout.endTime) && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                  <Clock className="h-3 w-3" />
                  {formatShortTime(workout.startTime)}
                  {workout.endTime ? ` – ${formatShortTime(workout.endTime)}` : ""}
                </span>
              )}

              {workout.durationMinutes != null && (
                <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  {workout.durationMinutes} min
                </span>
              )}
            </div>

            {workout.notes && (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {workout.notes}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEditWorkout(workout)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500/40 hover:text-emerald-600 dark:border-white/[0.08] dark:text-slate-200 dark:hover:text-emerald-400"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Session
            </button>

            <button
              type="button"
              disabled={isDeletingWorkout}
              onClick={() => onDeleteWorkout(workout)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:border-rose-300 hover:bg-rose-50 disabled:opacity-50 dark:border-white/[0.08] dark:text-rose-400 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/10"
            >
              {isDeletingWorkout ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              Delete
            </button>
          </div>
        </div>

        {/* Mini Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-slate-100 pt-3.5 dark:border-white/[0.06]">
          <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-[#0D111A]">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Exercises
            </p>
            <p className="mt-0.5 text-base font-bold tabular-nums text-slate-900 dark:text-white">
              {stats.exerciseCount}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-[#0D111A]">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Total Sets
            </p>
            <p className="mt-0.5 text-base font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {stats.totalSets}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-[#0D111A]">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Volume
            </p>
            <p className="mt-0.5 text-base font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
              {stats.totalVolumeKg.toLocaleString("en-IN")}{" "}
              <span className="text-xs font-normal text-slate-400">kg</span>
            </p>
          </div>
        </div>
      </div>

      {/* Add Exercise Form */}
      <form
        onSubmit={handleAddExercise}
        className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#111622]"
      >
        <select
          value={selectedExerciseId}
          onChange={(e) => setSelectedExerciseId(e.target.value)}
          disabled={isLoadingCatalog || addExerciseMutation.isPending}
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
        >
          <option value="">
            {isLoadingCatalog
              ? "Loading active exercises..."
              : "Select an exercise to add..."}
          </option>
          {activeExercises.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.name} ({EXERCISE_CATEGORY_LABELS[ex.category]}
              {ex.muscleGroup ? ` • ${ex.muscleGroup}` : ""})
            </option>
          ))}
        </select>

        <input
          type="text"
          value={newExerciseNotes}
          onChange={(e) => setNewExerciseNotes(e.target.value)}
          placeholder="Optional note (e.g., slow tempo)"
          className="sm:w-52 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
        />

        <button
          type="submit"
          disabled={!selectedExerciseId || addExerciseMutation.isPending}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          {addExerciseMutation.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          Add Exercise
        </button>
      </form>

      {/* Exercises & Sets List */}
      {sortedExercises.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center dark:border-white/10 dark:bg-[#111622]">
          <Dumbbell className="h-7 w-7 text-slate-400" />
          <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
            No exercises added yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Pick an active exercise above to start logging sets for this session.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedExercises.map((we, idx) => {
            const sortedSets = [...(we.sets ?? [])].sort(
              (a, b) => a.setNumber - b.setNumber
            );
            const draft = getDraft(we.id);
            const draftError = setErrors[we.id];
            const isEditingNotes = editingExerciseId === we.id;

            return (
              <div
                key={we.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]"
              >
                {/* Exercise Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        {idx + 1}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {we.exercise.name}
                      </h3>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                        {EXERCISE_CATEGORY_LABELS[we.exercise.category]}
                      </span>
                      {we.exercise.muscleGroup && (
                        <span className="text-[11px] text-slate-400">
                          {we.exercise.muscleGroup}
                        </span>
                      )}
                    </div>

                    {/* Exercise Notes Inline Editor */}
                    {isEditingNotes ? (
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="text"
                          value={editingExerciseNotes}
                          onChange={(e) =>
                            setEditingExerciseNotes(e.target.value)
                          }
                          placeholder="Add exercise note..."
                          className="w-64 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                        />
                        <button
                          type="button"
                          disabled={updateExerciseMutation.isPending}
                          onClick={() => handleSaveExerciseNotes(we)}
                          className="rounded-lg bg-emerald-600 p-1 text-white hover:bg-emerald-500"
                          aria-label="Save notes"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingExerciseId(null)}
                          className="rounded-lg border border-slate-200 p-1 text-slate-400 hover:text-slate-600 dark:border-white/[0.08]"
                          aria-label="Cancel"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      we.notes && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {we.notes}
                        </p>
                      )
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {!isEditingNotes && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingExerciseId(we.id);
                          setEditingExerciseNotes(we.notes ?? "");
                        }}
                        aria-label="Edit exercise notes"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={removeExerciseMutation.isPending}
                      onClick={() => handleRemoveExercise(we)}
                      aria-label="Remove exercise"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Sets Table */}
                {sortedSets.length > 0 && (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-[11px] text-slate-400 dark:border-white/[0.06]">
                          <th className="py-1.5 pr-2 font-medium">Set</th>
                          <th className="py-1.5 pr-2 font-medium">Reps</th>
                          <th className="py-1.5 pr-2 font-medium">Weight (kg)</th>
                          <th className="py-1.5 pr-2 font-medium">Time (s)</th>
                          <th className="py-1.5 pr-2 font-medium">Dist (km)</th>
                          <th className="py-1.5 pr-2 font-medium">Notes</th>
                          <th className="py-1.5 text-right font-medium">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                        {sortedSets.map((set) => {
                          const key = `${we.id}-${set.id}`;
                          const isEditing = editingSetKey === key;

                          if (isEditing) {
                            return (
                              <tr key={set.id}>
                                <td className="py-2 pr-2 font-semibold tabular-nums text-slate-500">
                                  #{set.setNumber}
                                </td>
                                <td className="py-2 pr-2">
                                  <input
                                    type="number"
                                    min={1}
                                    value={editingSetDraft.repetitions}
                                    onChange={(e) =>
                                      setEditingSetDraft((p) => ({
                                        ...p,
                                        repetitions: e.target.value,
                                      }))
                                    }
                                    className="w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                                  />
                                </td>
                                <td className="py-2 pr-2">
                                  <input
                                    type="number"
                                    min={0}
                                    step="0.5"
                                    value={editingSetDraft.weight}
                                    onChange={(e) =>
                                      setEditingSetDraft((p) => ({
                                        ...p,
                                        weight: e.target.value,
                                      }))
                                    }
                                    className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                                  />
                                </td>
                                <td className="py-2 pr-2">
                                  <input
                                    type="number"
                                    min={1}
                                    value={editingSetDraft.durationSeconds}
                                    onChange={(e) =>
                                      setEditingSetDraft((p) => ({
                                        ...p,
                                        durationSeconds: e.target.value,
                                      }))
                                    }
                                    className="w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                                  />
                                </td>
                                <td className="py-2 pr-2">
                                  <input
                                    type="number"
                                    min={0}
                                    step="0.1"
                                    value={editingSetDraft.distance}
                                    onChange={(e) =>
                                      setEditingSetDraft((p) => ({
                                        ...p,
                                        distance: e.target.value,
                                      }))
                                    }
                                    className="w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                                  />
                                </td>
                                <td className="py-2 pr-2">
                                  <input
                                    type="text"
                                    value={editingSetDraft.notes}
                                    onChange={(e) =>
                                      setEditingSetDraft((p) => ({
                                        ...p,
                                        notes: e.target.value,
                                      }))
                                    }
                                    className="w-28 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                                  />
                                </td>
                                <td className="py-2 text-right">
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={updateSetMutation.isPending}
                                      onClick={() => handleSaveSet(we.id, set)}
                                      className="rounded-lg bg-emerald-600 p-1 text-white hover:bg-emerald-500"
                                      aria-label="Save set"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingSetKey(null)}
                                      className="rounded-lg border border-slate-200 p-1 text-slate-400 hover:text-slate-600 dark:border-white/[0.08]"
                                      aria-label="Cancel edit"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          }

                          return (
                            <tr
                              key={set.id}
                              className="text-slate-700 dark:text-slate-200"
                            >
                              <td className="py-2 pr-2 font-semibold tabular-nums text-slate-500">
                                #{set.setNumber}
                              </td>
                              <td className="py-2 pr-2 tabular-nums">
                                {set.repetitions ?? "—"}
                              </td>
                              <td className="py-2 pr-2 tabular-nums">
                                {set.weight != null ? Number(set.weight) : "—"}
                              </td>
                              <td className="py-2 pr-2 tabular-nums">
                                {set.durationSeconds ?? "—"}
                              </td>
                              <td className="py-2 pr-2 tabular-nums">
                                {set.distance != null
                                  ? Number(set.distance)
                                  : "—"}
                              </td>
                              <td className="max-w-[140px] truncate py-2 pr-2 text-slate-500 dark:text-slate-400">
                                {set.notes ?? "—"}
                              </td>
                              <td className="py-2 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => startEditingSet(we.id, set)}
                                    aria-label="Edit set"
                                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deleteSetMutation.isPending}
                                    onClick={() =>
                                      handleDeleteSet(we.id, set.id)
                                    }
                                    aria-label="Delete set"
                                    className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {editingSetError &&
                      editingSetKey?.startsWith(`${we.id}-`) && (
                        <p className="mt-1.5 text-[11px] font-medium text-rose-500">
                          {editingSetError}
                        </p>
                      )}
                  </div>
                )}

                {/* Add Set Inline Form */}
                <form
                  onSubmit={(e) => handleAddSet(e, we)}
                  className="mt-3 border-t border-slate-100 pt-3 dark:border-white/[0.06]"
                >
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={draft.repetitions}
                      onChange={(e) =>
                        updateDraftField(we.id, "repetitions", e.target.value)
                      }
                      placeholder="Reps"
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                    />
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      value={draft.weight}
                      onChange={(e) =>
                        updateDraftField(we.id, "weight", e.target.value)
                      }
                      placeholder="Weight (kg)"
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                    />
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={draft.durationSeconds}
                      onChange={(e) =>
                        updateDraftField(
                          we.id,
                          "durationSeconds",
                          e.target.value
                        )
                      }
                      placeholder="Time (sec)"
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                    />
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={draft.distance}
                      onChange={(e) =>
                        updateDraftField(we.id, "distance", e.target.value)
                      }
                      placeholder="Dist (km)"
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                    />
                    <input
                      type="text"
                      maxLength={500}
                      value={draft.notes}
                      onChange={(e) =>
                        updateDraftField(we.id, "notes", e.target.value)
                      }
                      placeholder="Note"
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
                    />
                    <button
                      type="submit"
                      disabled={addSetMutation.isPending}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                    >
                      {addSetMutation.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                      Add Set
                    </button>
                  </div>

                  {draftError && (
                    <p className="mt-1.5 text-[11px] font-medium text-rose-500">
                      {draftError}
                    </p>
                  )}
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};