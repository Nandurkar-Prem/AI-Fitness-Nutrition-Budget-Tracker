import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  Moon,
} from "lucide-react";
import type { WorkoutMetrics, WorkoutSession } from "../types/workout.types";

interface WorkoutHeaderProps {
  date: string;
  todayDate: string;
  session: WorkoutSession | undefined;
  metrics: WorkoutMetrics;
  onPrevDate: () => void;
  onNextDate: () => void;
  onGoToday: () => void;
  onToggleRestDay: (isRestDay: boolean) => void;
  onUpdateDuration: (minutes: number) => void;
  onOpenSchedule: () => void;
}

interface DurationInputProps {
  value: number;
  disabled: boolean;
  onCommit: (minutes: number) => void;
}

function DurationInput({ value, disabled, onCommit }: DurationInputProps) {
  const [draft, setDraft] = useState(String(value));

  const commit = () => {
    const parsed = Number(draft);
    if (Number.isNaN(parsed)) {
      setDraft(String(value));
      return;
    }
    const clamped = Math.max(0, Math.min(360, Math.round(parsed)));
    setDraft(String(clamped));
    if (clamped !== value) {
      onCommit(clamped);
    }
  };

  return (
    <input
      type="number"
      min={0}
      max={360}
      disabled={disabled}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.currentTarget.blur();
        }
      }}
      aria-label="Estimated duration in minutes"
      className="w-20 rounded-lg border border-transparent bg-slate-50 px-2 py-0.5 text-2xl font-semibold tabular-nums text-amber-600 outline-none transition focus:border-amber-500/50 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#0D111A] dark:text-amber-400"
    />
  );
}

function formatDisplayDate(isoDate: string, todayDate: string): string {
  if (isoDate === todayDate) return "Today";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function WorkoutHeader({
  date,
  todayDate,
  session,
  metrics,
  onPrevDate,
  onNextDate,
  onGoToday,
  onToggleRestDay,
  onUpdateDuration,
  onOpenSchedule,
}: WorkoutHeaderProps) {
  const isRestDay = Boolean(session?.isRestDay);
  const durationValue = isRestDay ? 0 : session?.estimatedDurationMin ?? 0;

  const progressPct =
    metrics.totalSets > 0
      ? Math.min(100, Math.round((metrics.completedSets / metrics.totalSets) * 100))
      : 0;

  return (
    <header className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Workouts
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Track your daily exercises and stay consistent
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-0.5 dark:border-white/[0.08] dark:bg-[#111622]">
            <button
              type="button"
              onClick={onPrevDate}
              aria-label="Previous day"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onGoToday}
              className="min-w-[96px] px-2.5 text-xs font-medium text-slate-800 transition hover:text-emerald-600 dark:text-slate-200 dark:hover:text-emerald-400"
            >
              {formatDisplayDate(date, todayDate)}
            </button>
            <button
              type="button"
              onClick={onNextDate}
              aria-label="Next day"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenSchedule}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:border-emerald-500/50 hover:text-emerald-700 dark:border-white/[0.08] dark:bg-[#111622] dark:text-slate-200 dark:hover:border-emerald-500/50 dark:hover:text-emerald-400"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Schedule
          </button>

          <button
            type="button"
            onClick={() => onToggleRestDay(!isRestDay)}
            aria-pressed={isRestDay}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition ${
              isRestDay
                ? "border-slate-300 bg-slate-200/80 text-slate-900 dark:border-white/15 dark:bg-white/[0.12] dark:text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#111622] dark:text-slate-300 dark:hover:bg-white/[0.05]"
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            Rest Day
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Completed Sets */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Completed Sets
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {metrics.completedSets}{" "}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">
                / {metrics.totalSets}
              </span>
            </span>
            <span className="text-xs font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
              {progressPct}%
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0D111A]">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Total Volume */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Volume
            </span>
            <Dumbbell className="h-4 w-4 text-cyan-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold tabular-nums text-cyan-600 dark:text-cyan-400">
              {metrics.totalVolumeKg.toLocaleString("en-IN")}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              kg
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
            Calculated from checked sets
          </p>
        </div>

        {/* Est. Duration */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Est. Duration
            </span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <DurationInput
              key={`${date}-${durationValue}`}
              value={durationValue}
              disabled={isRestDay}
              onCommit={onUpdateDuration}
            />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              min
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
            Click value to adjust
          </p>
        </div>
      </div>
    </header>
  );
}