import { AlertCircle, CheckCircle2, PieChart } from "lucide-react";

import type {
  FitnessGoal,
  MacroTargets,
  MealNutritionResponse,
  MealResponse,
  MealType,
} from "../types/nutrition.types";

interface EnergyMacroSplitProps {
  meals: MealResponse[];
  totals: MealNutritionResponse;
  targets: MacroTargets;
  fitnessGoal: FitnessGoal;
}

const MEAL_BAR_META: Record<
  MealType,
  { label: string; barClass: string; dotClass: string }
> = {
  BREAKFAST: {
    label: "Breakfast",
    barClass: "bg-cyan-500 dark:bg-cyan-400",
    dotClass: "bg-cyan-500 dark:bg-cyan-400",
  },
  LUNCH: {
    label: "Lunch",
    barClass: "bg-emerald-500 dark:bg-emerald-400",
    dotClass: "bg-emerald-500 dark:bg-emerald-400",
  },
  DINNER: {
    label: "Dinner",
    barClass: "bg-amber-500 dark:bg-amber-400",
    dotClass: "bg-amber-500 dark:bg-amber-400",
  },
  SNACK: {
    label: "Snacks",
    barClass: "bg-violet-500 dark:bg-violet-400",
    dotClass: "bg-violet-500 dark:bg-violet-400",
  },
};

const GOAL_LABELS: Record<FitnessGoal, string> = {
  FAT_LOSS: "Fat Loss",
  MUSCLE_GAIN: "Muscle Gain",
  MAINTENANCE: "Maintenance",
  RECOMPOSITION: "Recomposition",
};

export default function EnergyMacroSplit({
  meals,
  totals,
  targets,
  fitnessGoal,
}: EnergyMacroSplitProps) {
  // 1. Meal Calorie Distribution
  const totalLoggedKcal = meals.reduce(
    (sum, meal) => sum + meal.nutrition.totalCalories,
    0
  );

  const mealSegments = meals.map((meal) => {
    const kcal = meal.nutrition.totalCalories;
    const pct =
      totalLoggedKcal > 0 ? Math.round((kcal / totalLoggedKcal) * 100) : 0;
    const meta = MEAL_BAR_META[meal.mealType];
    return {
      mealType: meal.mealType,
      label: meta.label,
      kcal,
      pct,
      barClass: meta.barClass,
      dotClass: meta.dotClass,
    };
  });

  // 2. Actual vs. Target Energy Macro Ratios (P=4 kcal/g, C=4 kcal/g, F=9 kcal/g)
  const actualProteinKcal = totals.totalProtein * 4;
  const actualCarbsKcal = totals.totalCarbohydrates * 4;
  const actualFatsKcal = totals.totalFats * 9;
  const actualMacroKcal = actualProteinKcal + actualCarbsKcal + actualFatsKcal;

  const targetProteinKcal = targets.protein * 4;
  const targetCarbsKcal = targets.carbohydrates * 4;
  const targetFatsKcal = targets.fats * 9;
  const targetMacroKcal = targetProteinKcal + targetCarbsKcal + targetFatsKcal;

  const macroRows = [
    {
      key: "protein",
      label: "Protein",
      actualPct:
        actualMacroKcal > 0
          ? Math.round((actualProteinKcal / actualMacroKcal) * 100)
          : 0,
      targetPct:
        targetMacroKcal > 0
          ? Math.round((targetProteinKcal / targetMacroKcal) * 100)
          : 0,
      barClass: "bg-cyan-500 dark:bg-cyan-400",
    },
    {
      key: "carbs",
      label: "Carbohydrates",
      actualPct:
        actualMacroKcal > 0
          ? Math.round((actualCarbsKcal / actualMacroKcal) * 100)
          : 0,
      targetPct:
        targetMacroKcal > 0
          ? Math.round((targetCarbsKcal / targetMacroKcal) * 100)
          : 0,
      barClass: "bg-emerald-500 dark:bg-emerald-400",
    },
    {
      key: "fats",
      label: "Fats",
      actualPct:
        actualMacroKcal > 0
          ? Math.round((actualFatsKcal / actualMacroKcal) * 100)
          : 0,
      targetPct:
        targetMacroKcal > 0
          ? Math.round((targetFatsKcal / targetMacroKcal) * 100)
          : 0,
      barClass: "bg-amber-500 dark:bg-amber-400",
    },
  ];

  // 3. Adherence Status Summary
  const maxDeviation = Math.max(
    ...macroRows.map((row) => Math.abs(row.actualPct - row.targetPct))
  );
  const proteinRow = macroRows[0];

  const isBalanced = actualMacroKcal > 0 && maxDeviation <= 8;
  const statusText =
    actualMacroKcal === 0
      ? "Log meals to evaluate your daily macro balance"
      : isBalanced
      ? `Macro balance in optimal range for ${GOAL_LABELS[fitnessGoal]}`
      : proteinRow.actualPct < proteinRow.targetPct - 5
      ? `Protein share is ${proteinRow.targetPct - proteinRow.actualPct}% below target — prioritize lean protein`
      : `Macro ratios slightly shifted — fine-tune upcoming portions`;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5 dark:border-white/[0.08] dark:bg-[#111622]">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Energy &amp; Macro Split
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Distribution of intake across meals and target ratios
          </p>
        </div>
        <PieChart
          size={17}
          className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
        />
      </div>

      {/* Section 1: Meal Calorie Distribution */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Meal Calorie Distribution
          </span>
          <span className="text-[11px] font-medium text-slate-400 tabular-nums dark:text-slate-500">
            {totalLoggedKcal.toLocaleString("en-IN")} kcal logged
          </span>
        </div>

        {/* Stacked Horizontal Bar */}
        <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.07]">
          {totalLoggedKcal > 0 &&
            mealSegments.map((seg) =>
              seg.pct > 0 ? (
                <div
                  key={seg.mealType}
                  title={`${seg.label}: ${seg.kcal} kcal (${seg.pct}%)`}
                  className={`h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full ${seg.barClass}`}
                  style={{ width: `${seg.pct}%` }}
                />
              ) : null
            )}
        </div>

        {/* Legend */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {mealSegments.map((seg) => (
            <div key={seg.mealType} className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${seg.dotClass}`} />
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200">
                  {seg.label}
                </span>
              </div>
              <span className="pl-3.5 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                {seg.pct}% calories
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="my-4 border-t border-slate-100 dark:border-white/[0.06]" />

      {/* Section 2: Actual vs. Target Macro Ratios */}
      <div>
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Actual vs. Target Macro Ratios
        </span>

        <div className="mt-3 space-y-3">
          {macroRows.map((row) => (
            <div key={row.key} className="space-y-1">
              <div className="flex items-center justify-between text-[11px] tabular-nums">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {row.label}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  <strong className="text-slate-800 dark:text-white">
                    {row.actualPct}%
                  </strong>{" "}
                  <span className="text-slate-400 dark:text-slate-500">
                    • Target: {row.targetPct}%
                  </span>
                </span>
              </div>

              {/* Progress Bar with Target Tick Marker */}
              <div className="relative h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.07]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${row.barClass}`}
                  style={{ width: `${Math.min(100, row.actualPct)}%` }}
                />
                {row.targetPct > 0 && (
                  <span
                    title={`Target ${row.targetPct}%`}
                    style={{ left: `${Math.min(98, row.targetPct)}%` }}
                    className="absolute -top-0.5 h-3 w-0.5 rounded-full bg-slate-900/60 dark:bg-white/80"
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Status Footer */}
      <div
        className={`mt-4 flex items-center gap-2 rounded-xl border px-3 py-2 text-[11px] font-medium ${
          actualMacroKcal === 0
            ? "border-slate-200 bg-slate-50 text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-400"
            : isBalanced
            ? "border-emerald-200/80 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
            : "border-amber-200/80 bg-amber-50/70 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
        }`}
      >
        {actualMacroKcal > 0 && isBalanced ? (
          <CheckCircle2 size={14} className="shrink-0" />
        ) : (
          <AlertCircle size={14} className="shrink-0" />
        )}
        <span>{statusText}</span>
      </div>
    </section>
  );
}