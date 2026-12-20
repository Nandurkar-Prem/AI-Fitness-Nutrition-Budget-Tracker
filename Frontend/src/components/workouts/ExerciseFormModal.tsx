import React, { useState } from "react";
import { Loader2, X } from "lucide-react";

import {
  DIFFICULTY_LABELS,
  DIFFICULTY_LEVELS,
  EXERCISE_CATEGORIES,
  EXERCISE_CATEGORY_LABELS,
  type DifficultyLevel,
  type ExerciseCategory,
  type ExerciseResponse,
  type UpsertExerciseRequest,
} from "../types/workout.types";

interface ExerciseFormModalProps {
  isOpen: boolean;
  editingExercise: ExerciseResponse | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (
    payload: UpsertExerciseRequest,
    editingId?: number
  ) => Promise<void>;
}

type ExerciseFormBodyProps = Omit<ExerciseFormModalProps, "isOpen">;

const ExerciseFormBody: React.FC<ExerciseFormBodyProps> = ({
  editingExercise,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(() => editingExercise?.name ?? "");
  const [category, setCategory] = useState<ExerciseCategory>(
    () => editingExercise?.category ?? "STRENGTH"
  );
  const [muscleGroup, setMuscleGroup] = useState(
    () => editingExercise?.muscleGroup ?? ""
  );
  const [equipment, setEquipment] = useState(
    () => editingExercise?.equipment ?? ""
  );
  const [difficultyLevel, setDifficultyLevel] = useState<DifficultyLevel | "">(
    () => editingExercise?.difficultyLevel ?? ""
  );
  const [description, setDescription] = useState(
    () => editingExercise?.description ?? ""
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMuscle = muscleGroup.trim();
    const trimmedEquipment = equipment.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setValidationError("Exercise name is required.");
      return;
    }
    if (trimmedName.length > 150) {
      setValidationError("Exercise name cannot exceed 150 characters.");
      return;
    }
    if (trimmedMuscle.length > 100) {
      setValidationError("Muscle group cannot exceed 100 characters.");
      return;
    }
    if (trimmedEquipment.length > 100) {
      setValidationError("Equipment cannot exceed 100 characters.");
      return;
    }

    setValidationError(null);

    const payload: UpsertExerciseRequest = {
      name: trimmedName,
      category,
      description: trimmedDescription || null,
      muscleGroup: trimmedMuscle || null,
      equipment: trimmedEquipment || null,
      difficultyLevel: difficultyLevel || null,
    };

    await onSubmit(payload, editingExercise?.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/[0.1] dark:bg-[#111622]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/[0.06]">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {editingExercise ? "Edit Exercise" : "Add New Exercise"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Admin catalog management — visible to all users when active
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {validationError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400">
              {validationError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Exercise Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              maxLength={150}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Barbell Bench Press"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ExerciseCategory)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              >
                {EXERCISE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {EXERCISE_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Difficulty Level
              </label>
              <select
                value={difficultyLevel}
                onChange={(e) =>
                  setDifficultyLevel(e.target.value as DifficultyLevel | "")
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              >
                <option value="">Not specified</option>
                {DIFFICULTY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {DIFFICULTY_LABELS[level]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Muscle Group
              </label>
              <input
                type="text"
                maxLength={100}
                value={muscleGroup}
                onChange={(e) => setMuscleGroup(e.target.value)}
                placeholder="e.g., Chest, Triceps"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Equipment
              </label>
              <input
                type="text"
                maxLength={100}
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                placeholder="e.g., Barbell, Dumbbell, Bodyweight"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Description / Form Cues
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief cues or movement notes..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.04]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              {isSubmitting && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              {editingExercise ? "Save Changes" : "Create Exercise"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const ExerciseFormModal: React.FC<ExerciseFormModalProps> = ({
  isOpen,
  editingExercise,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <ExerciseFormBody
      key={editingExercise ? `edit-${editingExercise.id}` : "new"}
      editingExercise={editingExercise}
      isSubmitting={isSubmitting}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
};