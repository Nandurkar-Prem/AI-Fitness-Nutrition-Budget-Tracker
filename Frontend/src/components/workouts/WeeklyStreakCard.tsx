import { Check } from "lucide-react";
import type { WeeklyConsistency } from "../types/workout.types";

interface WeeklyStreakCardProps {
  consistency: WeeklyConsistency | undefined;
  onSelectDate?: (date: string) => void;
}

export function WeeklyStreakCard({
  consistency,
  onSelectDate,
}: WeeklyStreakCardProps) {
  const goalDays = consistency?.goalDays ?? 4;
  const completedDays = consistency?.completedDays ?? 0;
  const days = consistency?.days ?? [];
  const remaining = Math.max(0, goalDays - completedDays);

  const footerNote =
    remaining === 0
      ? "Weekly goal reached. Nice consistency."
      : remaining === 1
        ? "1 more session to hit your weekly goal."
        : `${remaining} more sessions to hit your weekly goal.`;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/8 dark:bg-[#111622]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          This Week
        </h2>
        <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
          {completedDays} / {goalDays} days
        </span>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {days.map((day, index) => {
          const baseClasses =
            "flex h-10 w-full items-center justify-center rounded-xl text-xs font-semibold transition";

          const stateClasses = day.completed
            ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/20"
            : day.isToday
              ? "border border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "bg-slate-100 text-slate-500 dark:bg-[#0D111A] dark:text-slate-400";

          return (
            <div key={`${day.date}-${index}`} className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                {day.label}
              </span>
              <button
                type="button"
                onClick={() => onSelectDate?.(day.date)}
                title={day.date}
                aria-label={`${day.date}${day.completed ? ", completed" : ""}`}
                className={`${baseClasses} ${stateClasses}`}
              >
                {day.completed ? (
                  <Check className="h-4 w-4 stroke-[2.5]" />
                ) : (
                  <span className="tabular-nums">{day.date.slice(-2)}</span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        {footerNote}
      </p>
    </section>
  );
}