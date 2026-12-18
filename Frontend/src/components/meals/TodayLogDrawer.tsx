import React from "react";
import { X, CheckCircle2, Copy, Utensils } from "lucide-react";
import type { LoggedMealEntry } from "../types/meals";
import { formatInr } from "../../utils/mealCalculations";

interface TodayLogDrawerProps {
  isOpen: boolean;
  entries: LoggedMealEntry[];
  onClose: () => void;
}

export const TodayLogDrawer: React.FC<TodayLogDrawerProps> = ({
  isOpen,
  entries,
  onClose,
}) => {
  if (!isOpen) return null;

  const totals = entries.reduce(
    (acc, entry) => {
      acc.calories += entry.totalCalories;
      acc.protein += entry.totalProtein;
      acc.cost += entry.totalCost;
      return acc;
    },
    { calories: 0, protein: 0, cost: 0 }
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/[0.1] dark:bg-[#111622]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/[0.08]">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Today&apos;s Bulk Logs
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Meals &amp; quick-copied slots sent to today&apos;s diary
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close today's log drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-2 border-b border-slate-200 bg-slate-50 px-6 py-3.5 text-center dark:border-white/[0.08] dark:bg-[#0D111A]">
          <div>
            <p className="text-[10px] uppercase text-slate-400">Calories</p>
            <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
              {Math.round(totals.calories)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-cyan-400">Protein</p>
            <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
              {Math.round(totals.protein * 10) / 10}g
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-emerald-400">Cost</p>
            <p className="text-sm font-semibold tabular-nums text-emerald-400">
              {formatInr(totals.cost)}
            </p>
          </div>
        </div>

        {/* Entries */}
        <div className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
          {entries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
              No meals logged from templates yet. Click{" "}
              <span className="font-semibold text-emerald-400">
                Log to Today
              </span>{" "}
              on any card or copy a slot from yesterday.
            </div>
          ) : (
            entries.map((entry) => {
              const timeLabel = new Date(entry.loggedAt).toLocaleTimeString(
                "en-IN",
                { hour: "2-digit", minute: "2-digit" }
              );

              return (
                <div
                  key={entry.logId}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/[0.06] dark:bg-[#0D111A]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        {entry.source === "QUICK_COPY" ? (
                          <Copy className="h-3.5 w-3.5 text-cyan-400" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        )}
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {entry.mealType} · {timeLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        {entry.name}
                      </p>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-emerald-400">
                      {formatInr(entry.totalCost)}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {entry.totalCalories} kcal · {entry.totalProtein}g protein ·{" "}
                    {entry.items.length} items
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {entry.items.map((item, idx) => (
                      <span
                        key={`${item.foodId}-${idx}`}
                        className="inline-flex items-center gap-1 rounded bg-white px-1.5 py-0.5 text-[10px] tabular-nums text-slate-600 ring-1 ring-slate-200 dark:bg-[#111622] dark:text-slate-300 dark:ring-white/[0.06]"
                      >
                        <Utensils className="h-2.5 w-2.5 text-slate-400" />
                        {item.foodName} ({item.quantity}g)
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};