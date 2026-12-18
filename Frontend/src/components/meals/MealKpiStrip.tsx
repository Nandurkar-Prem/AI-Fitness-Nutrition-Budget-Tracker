import React from "react";
import { Layers, Flame, Beef, IndianRupee } from "lucide-react";
import type { MealTemplateResponse } from "../types/meals";
import { formatInr } from "../../utils/mealCalculations";

interface MealKpiStripProps {
  meals: MealTemplateResponse[];
  todayLoggedCount: number;
}

export const MealKpiStrip: React.FC<MealKpiStripProps> = ({
  meals,
  todayLoggedCount,
}) => {
  const count = meals.length;

  const avgCalories =
    count > 0
      ? Math.round(meals.reduce((s, m) => s + m.totalCalories, 0) / count)
      : 0;

  const avgProtein =
    count > 0
      ? Math.round(
          (meals.reduce((s, m) => s + m.totalProtein, 0) / count) * 10
        ) / 10
      : 0;

  const avgCost =
    count > 0
      ? meals.reduce((s, m) => s + m.totalCost, 0) / count
      : 0;

  const totalLogs = meals.reduce((s, m) => s + m.timesLogged, 0);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Saved Templates
          </span>
          <Layers className="h-4 w-4 text-emerald-500" />
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {count}
          </span>
          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {totalLogs} total logs · {todayLoggedCount} today
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Avg Calories
          </span>
          <Flame className="h-4 w-4 text-amber-400" />
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {avgCalories}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            kcal / meal
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Avg Protein
          </span>
          <Beef className="h-4 w-4 text-cyan-400" />
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {avgProtein}g
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            per combo
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Avg Cost
          </span>
          <IndianRupee className="h-4 w-4 text-emerald-400" />
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatInr(avgCost)}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            estimated / meal
          </span>
        </div>
      </div>
    </div>
  );
};