import { Link } from "react-router-dom";
import {
  Coffee,
  Sun,
  Moon,
  Cookie,
  Utensils,
  ArrowUpRight,
  Clock,
} from "lucide-react";

import type { Meal, MealType } from "../../../components/types/dashboard.types";

interface TodaysMealsProps {
  meals: Meal[];
  selectedDate: string;
}

const mealConfig: Record<
  MealType,
  {
    label: string;
    icon: typeof Coffee;
    badgeClass: string;
    iconWrapClass: string;
  }
> = {
  BREAKFAST: {
    label: "Breakfast",
    icon: Coffee,
    badgeClass:
      "border-amber-200/70 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
    iconWrapClass:
      "border-amber-200/70 bg-amber-50 text-amber-600 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400",
  },
  LUNCH: {
    label: "Lunch",
    icon: Sun,
    badgeClass:
      "border-emerald-200/70 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
    iconWrapClass:
      "border-emerald-200/70 bg-emerald-50 text-emerald-600 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  DINNER: {
    label: "Dinner",
    icon: Moon,
    badgeClass:
      "border-cyan-200/70 bg-cyan-50 text-cyan-700 dark:border-cyan-500/25 dark:bg-cyan-500/10 dark:text-cyan-300",
    iconWrapClass:
      "border-cyan-200/70 bg-cyan-50 text-cyan-600 dark:border-cyan-500/25 dark:bg-cyan-500/10 dark:text-cyan-400",
  },
  SNACK: {
    label: "Snacks",
    icon: Cookie,
    badgeClass:
      "border-violet-200/70 bg-violet-50 text-violet-700 dark:border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-300",
    iconWrapClass:
      "border-violet-200/70 bg-violet-50 text-violet-600 dark:border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-400",
  },
};

export default function TodaysMeals({
  meals,
  selectedDate,
}: TodaysMealsProps) {
  const sortedMeals = [...meals].sort((a, b) => a.time.localeCompare(b.time));

  const totalCalories = sortedMeals.reduce(
    (sum, meal) => sum + meal.totalCalories,
    0
  );

  const formattedDate = new Date(
    Number(selectedDate.slice(0, 4)),
    Number(selectedDate.slice(5, 7)) - 1,
    Number(selectedDate.slice(8, 10))
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-colors duration-200 dark:border-white/[0.07] dark:bg-[#111622]/95 dark:shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-white/[0.06]">
        <div>
          <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">
            Meal Summary
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {sortedMeals.length > 0
              ? `${sortedMeals.length} logged meals totaling ${totalCalories.toLocaleString("en-IN")} kcal • ${formattedDate}`
              : `Food logged on ${formattedDate}`}
          </p>
        </div>

        <Link
          to="/meals"
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
        >
          <span>View All Meals</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* Empty State */}
      {sortedMeals.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="mb-3 rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs dark:border-white/[0.08] dark:bg-[#0D111A]">
            <Utensils size={22} className="text-slate-400 dark:text-slate-500" />
          </div>

          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            No meals logged
          </h3>

          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            No meals were recorded for {formattedDate}. Add your first meal to track calories and macros.
          </p>

          <Link
            to="/meals"
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
          >
            Log a meal
          </Link>
        </div>
      ) : (
        /* Meal Rows */
        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          {sortedMeals.map((meal) => {
            const config = mealConfig[meal.type];
            const Icon = config.icon;
            const hasMacros =
              meal.protein !== undefined ||
              meal.carbs !== undefined ||
              meal.fats !== undefined;

            const itemsSummary = meal.items
              .map((item) => `${item.name} (${item.quantity})`)
              .join(", ");

            return (
              <div
                key={meal.id}
                className="group flex items-center justify-between gap-3.5 py-3.5 first:pt-1.5 last:pb-1"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  {/* Thumbnail or Styled Fallback Icon */}
                  {meal.image ? (
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 dark:border-white/[0.08] dark:bg-white/[0.04]">
                      <img
                        src={meal.image}
                        alt={meal.name || config.label}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${config.iconWrapClass}`}
                    >
                      <Icon size={20} />
                    </div>
                  )}

                  {/* Meal Title, Time & Food Items */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">
                        {meal.name || config.label}
                      </h3>

                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${config.badgeClass}`}
                      >
                        {config.label}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 tabular-nums dark:text-slate-500">
                        <Clock size={11} />
                        {meal.time}
                      </span>
                    </div>

                    {itemsSummary && (
                      <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                        {itemsSummary}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Metrics: Macros & Calories */}
                <div className="flex shrink-0 items-center gap-4">
                  {hasMacros && (
                    <div className="hidden items-center gap-1.5 text-[11px] font-medium tabular-nums sm:flex">
                      {meal.protein !== undefined && (
                        <span className="rounded-md bg-cyan-50 px-1.5 py-0.5 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300">
                          {meal.protein}g P
                        </span>
                      )}
                      {meal.carbs !== undefined && (
                        <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                          {meal.carbs}g C
                        </span>
                      )}
                      {meal.fats !== undefined && (
                        <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                          {meal.fats}g F
                        </span>
                      )}
                    </div>
                  )}

                  <div className="min-w-[70px] text-right tabular-nums">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {meal.totalCalories.toLocaleString("en-IN")}
                    </span>
                    <span className="ml-1 text-[11px] text-slate-400 dark:text-slate-500">
                      kcal
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Summary */}
      {sortedMeals.length > 0 && (
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-white/[0.06]">
          <span className="text-slate-500 dark:text-slate-400">
            Total logged ({sortedMeals.length} meals)
          </span>
          <span className="font-bold text-slate-900 tabular-nums dark:text-white">
            {totalCalories.toLocaleString("en-IN")} kcal
          </span>
        </div>
      )}
    </section>
  );
}