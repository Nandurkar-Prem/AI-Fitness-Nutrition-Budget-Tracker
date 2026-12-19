import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  Moon,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { SCHEDULE_DAYS_META, SPLIT_PRESETS } from "../data/workout.mock";
import type {
  DayOfWeek,
  ExerciseCatalogItem,
  MuscleGroup,
  ScheduledExercise,
  SplitPreset,
  WorkoutSchedule,
  WorkoutScheduleDay,
} from "../types/workout.types";

interface WeeklyScheduleModalProps {
  isOpen: boolean;
  selectedDate: string;
  activeDayOfWeek: DayOfWeek;
  schedule: WorkoutSchedule | undefined;
  exerciseCatalog: ExerciseCatalogItem[];
  isSaving?: boolean;
  onClose: () => void;
  onSaveDay: (dayPlan: WorkoutScheduleDay) => void;
  onApplyToDate: (date: string) => void;
}

const MUSCLE_LABEL: Record<MuscleGroup, string> = {
  CHEST: "Chest",
  BACK: "Back",
  LEGS: "Legs",
  ARMS: "Arms",
  SHOULDERS: "Shoulders",
  CORE: "Core",
};

function createScheduleExerciseId(exerciseId: number): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `sched-${exerciseId}-${crypto.randomUUID().slice(0, 6)}`;
  }
  return `sched-${exerciseId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

interface DayTitleInputProps {
  title: string;
  disabled: boolean;
  onCommit: (nextTitle: string) => void;
}

function DayTitleInput({ title, disabled, onCommit }: DayTitleInputProps) {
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
      aria-label="Schedule day title"
      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 outline-none transition focus:border-emerald-500 disabled:opacity-60 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
    />
  );
}

interface ScheduleBodyProps {
  selectedDate: string;
  activeDayOfWeek: DayOfWeek;
  schedule: WorkoutSchedule | undefined;
  exerciseCatalog: ExerciseCatalogItem[];
  isSaving: boolean;
  onClose: () => void;
  onSaveDay: (dayPlan: WorkoutScheduleDay) => void;
  onApplyToDate: (date: string) => void;
}

function WeeklyScheduleModalBody({
  selectedDate,
  activeDayOfWeek,
  schedule,
  exerciseCatalog,
  isSaving,
  onClose,
  onSaveDay,
  onApplyToDate,
}: ScheduleBodyProps) {
  const [tabDay, setTabDay] = useState<DayOfWeek>(activeDayOfWeek);
  const [pickerSearch, setPickerSearch] = useState("");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const currentDayPlan: WorkoutScheduleDay = useMemo(() => {
    const found = schedule?.days.find((d) => d.dayOfWeek === tabDay);
    if (found) return found;
    const meta = SCHEDULE_DAYS_META.find((d) => d.dayOfWeek === tabDay);
    return {
      dayOfWeek: tabDay,
      label: meta?.label ?? tabDay,
      title: "Workout Day",
      split: "CUSTOM",
      isRestDay: false,
      exercises: [],
    };
  }, [schedule, tabDay]);

  const filteredCatalog = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return exerciseCatalog.slice(0, 8);
    return exerciseCatalog
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          MUSCLE_LABEL[item.muscleGroup].toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [exerciseCatalog, pickerSearch]);

  const updateDay = (patch: Partial<WorkoutScheduleDay>) => {
    onSaveDay({
      ...currentDayPlan,
      ...patch,
    });
  };

  const handleToggleRestDay = () => {
    const nextRest = !currentDayPlan.isRestDay;
    updateDay({
      isRestDay: nextRest,
      title: nextRest
        ? "Rest Day"
        : currentDayPlan.title === "Rest Day"
          ? "Workout Day"
          : currentDayPlan.title,
    });
  };

  const handleAddExercise = (item: ExerciseCatalogItem) => {
    const nextExercise: ScheduledExercise = {
      id: createScheduleExerciseId(item.id),
      exerciseId: item.id,
      name: item.name,
      muscleGroup: item.muscleGroup,
      sets: item.defaultSets,
      reps: item.defaultReps,
      weightKg: item.defaultWeightKg,
    };
    updateDay({
      isRestDay: false,
      exercises: [...currentDayPlan.exercises, nextExercise],
    });
  };

  const handleUpdateExercise = (
    exerciseId: string,
    patch: Partial<Pick<ScheduledExercise, "sets" | "reps" | "weightKg">>
  ) => {
    updateDay({
      exercises: currentDayPlan.exercises.map((ex) =>
        ex.id === exerciseId
          ? {
              ...ex,
              sets:
                patch.sets !== undefined
                  ? Math.max(1, Math.min(12, Math.round(patch.sets)))
                  : ex.sets,
              reps:
                patch.reps !== undefined
                  ? Math.max(0, Math.round(patch.reps))
                  : ex.reps,
              weightKg:
                patch.weightKg !== undefined
                  ? Math.max(0, patch.weightKg)
                  : ex.weightKg,
            }
          : ex
      ),
    });
  };

  const handleRemoveExercise = (exerciseId: string) => {
    updateDay({
      exercises: currentDayPlan.exercises.filter((ex) => ex.id !== exerciseId),
    });
  };

  const handleLoadIntoSelectedDate = () => {
    onApplyToDate(selectedDate);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="weekly-schedule-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/[0.08] dark:bg-[#111622]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08]">
          <div>
            <h2
              id="weekly-schedule-title"
              className="text-base font-semibold text-slate-900 dark:text-white"
            >
              Weekly Exercise Schedule
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Plan recurring exercises per day, then load into any logged date.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isSaving && (
              <span className="text-xs text-slate-400 dark:text-slate-500">
                Saving…
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close schedule modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mon - Sun Tabs */}
        <div className="grid grid-cols-7 gap-1.5 border-b border-slate-200/80 bg-slate-50/70 px-5 py-3 dark:border-white/[0.08] dark:bg-[#0D111A]">
          {SCHEDULE_DAYS_META.map(({ dayOfWeek, label }) => {
            const dayObj = schedule?.days.find((d) => d.dayOfWeek === dayOfWeek);
            const isSelectedTab = tabDay === dayOfWeek;
            const isDateMatch = activeDayOfWeek === dayOfWeek;
            const count = dayObj?.exercises.length ?? 0;

            return (
              <button
                key={dayOfWeek}
                type="button"
                onClick={() => setTabDay(dayOfWeek)}
                className={`flex flex-col items-center rounded-xl border px-2 py-2 text-xs font-medium transition ${
                  isSelectedTab
                    ? "border-emerald-500 bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"
                    : "border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 dark:border-white/[0.07] dark:bg-[#111622] dark:text-slate-200 dark:hover:border-white/15"
                }`}
              >
                <span className="flex items-center gap-1">
                  {label}
                  {isDateMatch && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelectedTab ? "bg-white" : "bg-emerald-500"
                      }`}
                      title="Matches selected date"
                    />
                  )}
                </span>
                <span
                  className={`mt-0.5 text-[10px] tabular-nums ${
                    isSelectedTab
                      ? "text-emerald-50"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {dayObj?.isRestDay ? "Rest" : `${count} ex`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Day Meta Controls */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Day Label
              </label>
              <DayTitleInput
                key={`${currentDayPlan.dayOfWeek}-${currentDayPlan.title}`}
                title={currentDayPlan.title}
                disabled={currentDayPlan.isRestDay}
                onCommit={(title) => updateDay({ title })}
              />
            </div>

            <div className="sm:col-span-4">
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Split
              </label>
              <select
                value={currentDayPlan.split}
                disabled={currentDayPlan.isRestDay}
                onChange={(e) =>
                  updateDay({ split: e.target.value as SplitPreset })
                }
                aria-label="Schedule day split"
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 outline-none transition focus:border-emerald-500 disabled:opacity-60 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              >
                {SPLIT_PRESETS.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
                <option value="CUSTOM">Custom</option>
              </select>
            </div>

            <div className="flex items-end sm:col-span-3">
              <button
                type="button"
                onClick={handleToggleRestDay}
                aria-pressed={currentDayPlan.isRestDay}
                className={`inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition ${
                  currentDayPlan.isRestDay
                    ? "border-slate-300 bg-slate-200 text-slate-900 dark:border-white/15 dark:bg-white/[0.12] dark:text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-300"
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                {currentDayPlan.isRestDay ? "Rest Day" : "Mark Rest"}
              </button>
            </div>
          </div>

          {/* Planned Exercises */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Planned Exercises ({currentDayPlan.exercises.length})
              </h3>
            </div>

            {currentDayPlan.isRestDay ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-xs text-slate-500 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-400">
                {currentDayPlan.label} is marked as a Rest Day. Toggle off above to add exercises.
              </div>
            ) : currentDayPlan.exercises.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-xs text-slate-500 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-400">
                No exercises scheduled for {currentDayPlan.label}. Add from the catalog below.
              </div>
            ) : (
              <div className="space-y-2">
                {currentDayPlan.exercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-white/[0.07] dark:bg-[#0D111A] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {ex.name}
                      </p>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {MUSCLE_LABEL[ex.muscleGroup]}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Sets
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={ex.sets}
                          onChange={(e) =>
                            handleUpdateExercise(ex.id, {
                              sets: Number(e.target.value),
                            })
                          }
                          className="h-8 w-14 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#111622] dark:text-white"
                        />
                      </label>

                      <label className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        kg
                        <input
                          type="number"
                          min={0}
                          step="0.5"
                          value={ex.weightKg}
                          onChange={(e) =>
                            handleUpdateExercise(ex.id, {
                              weightKg: Number(e.target.value),
                            })
                          }
                          className="h-8 w-16 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#111622] dark:text-white"
                        />
                      </label>

                      <label className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Reps
                        <input
                          type="number"
                          min={0}
                          value={ex.reps}
                          onChange={(e) =>
                            handleUpdateExercise(ex.id, {
                              reps: Number(e.target.value),
                            })
                          }
                          className="h-8 w-14 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#111622] dark:text-white"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => handleRemoveExercise(ex.id)}
                        aria-label={`Remove ${ex.name} from schedule`}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-rose-600 dark:hover:bg-white/[0.06] dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add to Day Picker */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.07] dark:bg-[#0D111A]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                placeholder={`Add exercise to ${currentDayPlan.label}...`}
                aria-label="Search exercises to add to schedule"
                className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#111622] dark:text-white dark:placeholder:text-slate-500"
              />
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {filteredCatalog.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAddExercise(item)}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/70 bg-white px-3 py-2 text-left text-xs transition hover:border-emerald-500/50 dark:border-white/[0.06] dark:bg-[#111622]"
                >
                  <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                    {item.name}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-emerald-600 dark:text-emerald-400">
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-slate-200/80 px-5 py-3.5 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Changes save automatically per day.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-200"
            >
              Done
            </button>
            <button
              type="button"
              onClick={handleLoadIntoSelectedDate}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-xs font-medium text-white transition hover:bg-emerald-600"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              Load Into {selectedDate}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WeeklyScheduleModal({
  isOpen,
  selectedDate,
  activeDayOfWeek,
  schedule,
  exerciseCatalog,
  isSaving = false,
  onClose,
  onSaveDay,
  onApplyToDate,
}: WeeklyScheduleModalProps) {
  if (!isOpen) return null;

  return (
    <WeeklyScheduleModalBody
      key={activeDayOfWeek}
      selectedDate={selectedDate}
      activeDayOfWeek={activeDayOfWeek}
      schedule={schedule}
      exerciseCatalog={exerciseCatalog}
      isSaving={isSaving}
      onClose={onClose}
      onSaveDay={onSaveDay}
      onApplyToDate={onApplyToDate}
    />
  );
}