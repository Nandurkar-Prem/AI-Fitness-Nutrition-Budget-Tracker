import type {
  MacroTargets,
  MealNutritionResponse,
} from "../types/nutrition.types";

interface MacroTelemetryStripProps {
  totals: MealNutritionResponse;
  targets: MacroTargets;
  isSyncing?: boolean;
}

interface TelemetryMetric {
  key: string;
  label: string;
  consumed: number;
  target: number;
  unit: string;
  barClass: string;
  accentTextClass: string;
}

const formatValue = (value: number, isCalories: boolean): string => {
  if (isCalories) {
    return Math.round(value).toLocaleString("en-IN");
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
};

export default function MacroTelemetryStrip({
  totals,
  targets,
  isSyncing = false,
}: MacroTelemetryStripProps) {
  const metrics: TelemetryMetric[] = [
    {
      key: "calories",
      label: "Calories",
      consumed: totals.totalCalories,
      target: targets.calories,
      unit: "kcal",
      barClass: "bg-emerald-500 dark:bg-emerald-400",
      accentTextClass: "text-emerald-600 dark:text-emerald-400",
    },
    {
      key: "protein",
      label: "Protein",
      consumed: totals.totalProtein,
      target: targets.protein,
      unit: "g",
      barClass: "bg-cyan-500 dark:bg-cyan-400",
      accentTextClass: "text-cyan-600 dark:text-cyan-400",
    },
    {
      key: "carbs",
      label: "Carbs",
      consumed: totals.totalCarbohydrates,
      target: targets.carbohydrates,
      unit: "g",
      barClass: "bg-amber-500 dark:bg-amber-400",
      accentTextClass: "text-amber-600 dark:text-amber-400",
    },
    {
      key: "fats",
      label: "Fats",
      consumed: totals.totalFats,
      target: targets.fats,
      unit: "g",
      barClass: "bg-rose-500 dark:bg-rose-400",
      accentTextClass: "text-rose-600 dark:text-rose-400",
    },
    {
      key: "fiber",
      label: "Fiber",
      consumed: totals.totalFiber,
      target: targets.fiber,
      unit: "g",
      barClass: "bg-green-500 dark:bg-green-400",
      accentTextClass: "text-green-600 dark:text-green-400",
    },
  ];

  return (
    <section
      aria-label="Daily macro telemetry"
      className="sticky top-2 z-20 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-xs backdrop-blur-md transition dark:border-white/[0.08] dark:bg-[#111622]/95"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-slate-200/80 dark:lg:divide-white/[0.07]">
        {metrics.map((metric) => {
          const isCalories = metric.key === "calories";
          const pct =
            metric.target > 0
              ? Math.min(100, Math.round((metric.consumed / metric.target) * 100))
              : 0;
          const remaining = metric.target - metric.consumed;
          const isOver = remaining < 0;

          const deltaText = isOver
            ? `+${formatValue(Math.abs(remaining), isCalories)}${
                isCalories ? "" : metric.unit
              } over`
            : `${formatValue(remaining, isCalories)}${
                isCalories ? "" : metric.unit
              } left`;

          return (
            <div
              key={metric.key}
              className={`flex flex-col justify-between px-1 lg:px-4 first:lg:pl-2 last:lg:pr-2 ${
                isSyncing ? "opacity-75" : "opacity-100"
              } transition-opacity`}
            >
              {/* Top row: Label + Remaining/Over delta */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {metric.label}
                </span>
                <span
                  className={`tabular-nums text-[11px] font-semibold ${
                    isOver
                      ? "text-rose-600 dark:text-rose-400"
                      : metric.accentTextClass
                  }`}
                >
                  {deltaText}
                </span>
              </div>

              {/* Middle row: Consumed / Target */}
              <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {formatValue(metric.consumed, isCalories)}
                </span>
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                  / {formatValue(metric.target, isCalories)} {metric.unit}
                </span>
              </div>

              {/* Bottom row: Slim progress bar */}
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.07]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isOver ? "bg-rose-500 dark:bg-rose-400" : metric.barClass
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}