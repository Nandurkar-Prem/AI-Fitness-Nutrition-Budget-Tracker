import React from "react";
import { Copy, Check, Loader2 } from "lucide-react";
import type { MealType, YesterdayMealSlot } from "../types/meals";
import { formatInr } from "../../utils/mealCalculations";

interface QuickCopyBarProps {
  slots: YesterdayMealSlot[];
  isLoading: boolean;
  copyingMealType: MealType | null;
  copiedMealType: MealType | null;
  onCopySlot: (slot: YesterdayMealSlot) => void;
}

export const QuickCopyBar: React.FC<QuickCopyBarProps> = ({
  slots,
  isLoading,
  copyingMealType,
  copiedMealType,
  onCopySlot,
}) => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Copy className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Quick Copy from Yesterday
          </h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-[#0D111A] dark:text-slate-400">
            1-Click Slot Clone
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Copies all ingredients from a slot straight into today&apos;s log
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-20 animate-pulse rounded-lg border border-slate-200 bg-slate-50 dark:border-white/[0.06] dark:bg-[#0D111A]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {slots.map((slot) => {
            const isCopying = copyingMealType === slot.mealType;
            const isCopied = copiedMealType === slot.mealType;

            return (
              <div
                key={slot.mealType}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 dark:border-white/[0.06] dark:bg-[#0D111A]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-500 dark:text-cyan-400">
                      {slot.mealType}
                    </span>
                    <span className="text-[11px] text-slate-400">·</span>
                    <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                      {slot.items.length} items
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs font-medium tabular-nums text-slate-800 dark:text-slate-200">
                    {slot.totalCalories} kcal · {slot.totalProtein}g P ·{" "}
                    {formatInr(slot.totalCost)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isCopying}
                  onClick={() => onCopySlot(slot)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    isCopied
                      ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                      : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-500 hover:text-slate-950 hover:ring-emerald-500 dark:bg-[#111622] dark:text-slate-200 dark:ring-white/10 dark:hover:bg-emerald-500 dark:hover:text-slate-950"
                  }`}
                >
                  {isCopying ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : isCopied ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {isCopied ? "Copied" : "Copy"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};