import { Plus, Search } from "lucide-react";
import { MUSCLE_FILTER_OPTIONS } from "../data/workout.mock";
import type {
  ExerciseCatalogItem,
  MuscleGroup,
} from "../types/workout.types";

interface AddExerciseCardProps {
  exercises: ExerciseCatalogItem[];
  search: string;
  muscleGroup: MuscleGroup | "ALL";
  isLoading?: boolean;
  onSearchChange: (value: string) => void;
  onMuscleGroupChange: (group: MuscleGroup | "ALL") => void;
  onAddExercise: (exercise: ExerciseCatalogItem) => void;
}

const MUSCLE_LABEL: Record<MuscleGroup, string> = {
  CHEST: "Chest",
  BACK: "Back",
  LEGS: "Legs",
  ARMS: "Arms",
  SHOULDERS: "Shoulders",
  CORE: "Core",
};

export function AddExerciseCard({
  exercises,
  search,
  muscleGroup,
  isLoading = false,
  onSearchChange,
  onMuscleGroupChange,
  onAddExercise,
}: AddExerciseCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#111622]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Quick Add Exercise
        </h2>
        {isLoading && (
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Filtering…
          </span>
        )}
      </div>

      {/* Search */}
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search exercises..."
          aria-label="Search exercises"
          className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white dark:placeholder:text-slate-500"
        />
      </div>

      {/* Muscle Filter Pills */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {MUSCLE_FILTER_OPTIONS.map((option) => {
          const active = muscleGroup === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onMuscleGroupChange(option.value)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                active
                  ? "bg-emerald-500 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 dark:bg-[#0D111A] dark:text-slate-300 dark:hover:bg-white/[0.08]"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Compact Catalog List */}
      <div className="mt-3 max-h-[360px] space-y-1.5 overflow-y-auto pr-0.5">
        {exercises.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-3 py-6 text-center text-xs text-slate-500 dark:bg-[#0D111A] dark:text-slate-400">
            No matching exercises found.
          </p>
        ) : (
          exercises.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-slate-50 px-3 py-2 transition hover:border-slate-300 dark:border-white/[0.06] dark:bg-[#0D111A] dark:hover:border-white/[0.14]"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                  {item.name}
                </p>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{MUSCLE_LABEL[item.muscleGroup]}</span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {item.defaultSets} × {item.defaultReps}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAddExercise(item)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500 hover:text-white dark:bg-emerald-500/15 dark:text-emerald-400 dark:hover:bg-emerald-500 dark:hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}