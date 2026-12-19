import { useState } from "react";
import { Check, Moon, Plus, Sparkles, Trash2 } from "lucide-react";
import { SPLIT_PRESETS } from "../data/workout.mock";
import type {
  MuscleGroup,
  SplitPreset,
  WorkoutMetrics,
  WorkoutSession,
} from "../types/workout.types";

interface WorkoutLogCardProps {
  session: WorkoutSession | undefined;
  metrics: WorkoutMetrics;
  isSaving?: boolean;
  isApplyingSchedule?: boolean;
  onUpdateTitle: (title: string) => void;
  onApplyPreset: (split: Exclude<SplitPreset, "CUSTOM">) => void;
  onApplySchedule: () => void;
  onToggleRestDay: (isRestDay: boolean) => void;
  onRemoveExercise: (exerciseId: string) => void;
  onAddSet: (exerciseId: string) => void;
  onUpdateSet: (
    exerciseId: string,
    setId: string,
    patch: Partial<{ weightKg: number; reps: number; completed: boolean }>
  ) => void;
  onToggleFinish: () => void;
}

interface SessionTitleInputProps {
  title: string;
  disabled: boolean;
  onCommit: (title: string) => void;
}

function SessionTitleInput({ title, disabled, onCommit }: SessionTitleInputProps) {
  const [draft, setDraft] = useState(title);

  const commit = () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      setDraft(title);
      return;
    }
    if (trimmed !== title) {
      onCommit(trimmed);
    }
  };

  return (
    <input
      type="text"
      value={draft}
      disabled={disabled}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      aria-label="Workout session title"
      className="w-full max-w-xs rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-lg font-semibold text-slate-900 outline-none transition hover:border-slate-200 focus:border-emerald-500/60 focus:bg-slate-50 disabled:opacity-60 dark:text-white dark:hover:border-white/10 dark:focus:bg-[#0D111A]"
    />
  );
}

const MUSCLE_BADGE_LABEL: Record<MuscleGroup, string> = {
  CHEST: "Chest",
  BACK: "Back",
  LEGS: "Legs",
  ARMS: "Arms",
  SHOULDERS: "Shoulders",
  CORE: "Core",
};

export function WorkoutLogCard({
  session,
  metrics,
  isSaving = false,
  isApplyingSchedule = false,
  onUpdateTitle,
  onApplyPreset,
  onApplySchedule,
  onToggleRestDay,
  onRemoveExercise,
  onAddSet,
  onUpdateSet,
  onToggleFinish,
}: WorkoutLogCardProps) {
  const isRestDay = Boolean(session?.isRestDay);
  const exercises = session?.exercises ?? [];
  const isFinished = Boolean(session?.completed);
  const readyToFinish = metrics.allSetsCompleted || isFinished;
  const sessionTitle = session?.title ?? "Workout Session";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#111622]">
      {/* Top Bar */}
      <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex items-center gap-2">
            <SessionTitleInput
              key={`${session?.date ?? "none"}-${sessionTitle}`}
              title={sessionTitle}
              disabled={isRestDay}
              onCommit={onUpdateTitle}
            />
            {isSaving && (
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                Saving…
              </span>
            )}
          </div>

          {!isRestDay && (
            <div className="flex flex-wrap items-center gap-1.5">
              {SPLIT_PRESETS.map((preset) => {
                const active = session?.split === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => onApplyPreset(preset.value)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 dark:bg-[#0D111A] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {!isRestDay && (
          <button
            type="button"
            onClick={onToggleFinish}
            disabled={exercises.length === 0}
            className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
              readyToFinish
                ? "bg-emerald-500 text-white hover:bg-emerald-600"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-200 dark:hover:bg-white/[0.06]"
            }`}
          >
            <Check className="h-4 w-4" />
            {isFinished ? "Completed" : "Finish Workout"}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="mt-4">
        {isRestDay ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center dark:border-white/[0.08] dark:bg-[#0D111A]">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-200/80 text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">
              <Moon className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
              Scheduled Rest Day
            </h2>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Recovery is part of the program. Switch back anytime to log sets or load a split.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => onToggleRestDay(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-emerald-600"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Start Workout
              </button>
            </div>
          </div>
        ) : exercises.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center dark:border-white/[0.08] dark:bg-[#0D111A]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              No exercises logged yet
            </h2>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Load your scheduled plan for this day, pick a split preset above, or mark today as a rest day.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onApplySchedule}
                disabled={isApplyingSchedule}
                className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-emerald-600 disabled:opacity-60"
              >
                {isApplyingSchedule ? "Loading Plan…" : "Load Today's Plan"}
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset("FULL_BODY")}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/[0.08] dark:bg-[#111622] dark:text-slate-200"
              >
                Load Full Body
              </button>
              <button
                type="button"
                onClick={() => onToggleRestDay(true)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/[0.08] dark:bg-[#111622] dark:text-slate-200"
              >
                Mark as Rest Day
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {exercises.map((exercise) => (
              <div
                key={exercise.id}
                className="rounded-xl border border-slate-200/90 bg-slate-50 p-4 dark:border-white/[0.07] dark:bg-[#0D111A]"
              >
                <div className="flex items-center justify-between gap-2 pb-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {exercise.name}
                    </h3>
                    <span className="shrink-0 rounded-md bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                      {MUSCLE_BADGE_LABEL[exercise.muscleGroup]}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveExercise(exercise.id)}
                    aria-label={`Remove ${exercise.name}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-rose-600 dark:hover:bg-white/[0.06] dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200/80 text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:border-white/[0.06] dark:text-slate-500">
                        <th className="w-14 py-2 pr-2">Set</th>
                        <th className="py-2 pr-2">Weight (kg)</th>
                        <th className="py-2 pr-2">Reps</th>
                        <th className="w-16 py-2 text-right">Done</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.05]">
                      {exercise.sets.map((set) => (
                        <tr
                          key={set.id}
                          className={`transition-colors ${
                            set.completed
                              ? "bg-emerald-500/[0.08] dark:bg-emerald-500/[0.12]"
                              : ""
                          }`}
                        >
                          <td className="py-2 pr-2 font-medium tabular-nums text-slate-500 dark:text-slate-400">
                            {set.setNumber}
                          </td>
                          <td className="py-2 pr-2">
                            <input
                              type="number"
                              min={0}
                              step="0.5"
                              value={set.weightKg}
                              onChange={(e) =>
                                onUpdateSet(exercise.id, set.id, {
                                  weightKg: Number(e.target.value),
                                })
                              }
                              aria-label={`Set ${set.setNumber} weight in kg`}
                              className="h-8 w-24 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium tabular-nums text-slate-900 outline-none transition focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#111622] dark:text-white"
                            />
                          </td>
                          <td className="py-2 pr-2">
                            <input
                              type="number"
                              min={0}
                              step={1}
                              value={set.reps}
                              onChange={(e) =>
                                onUpdateSet(exercise.id, set.id, {
                                  reps: Number(e.target.value),
                                })
                              }
                              aria-label={`Set ${set.setNumber} reps`}
                              className="h-8 w-20 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium tabular-nums text-slate-900 outline-none transition focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#111622] dark:text-white"
                            />
                          </td>
                          <td className="py-2 text-right">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={set.completed}
                              aria-label={`Mark set ${set.setNumber} done`}
                              onClick={() =>
                                onUpdateSet(exercise.id, set.id, {
                                  completed: !set.completed,
                                })
                              }
                              className={`ml-auto inline-flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                                set.completed
                                  ? "border-emerald-500 bg-emerald-500 text-white"
                                  : "border-slate-300 bg-white text-transparent hover:border-emerald-500 dark:border-white/15 dark:bg-[#111622]"
                              }`}
                            >
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => onAddSet(exercise.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Set
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}