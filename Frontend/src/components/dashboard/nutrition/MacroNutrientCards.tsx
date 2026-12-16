import { Beef, Wheat, Droplets, Sprout } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface MacroNutrient {
  name: string;
  consumed: number;
  target: number;
  unit: string;
  icon: LucideIcon;
  strokeHex: string;
  barClass: string;
  iconWrapClass: string;
  pillClass: string;
}

interface MacroNutrientCardsProps {
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
  proteinTarget: number;
  carbohydratesTarget: number;
  fatsTarget: number;
  fiberTarget: number;
}

const MacroNutrientCards = ({
  protein,
  carbohydrates,
  fats,
  fiber,
  proteinTarget,
  carbohydratesTarget,
  fatsTarget,
  fiberTarget,
}: MacroNutrientCardsProps) => {
  const nutrients: MacroNutrient[] = [
    {
      name: "Protein",
      consumed: protein,
      target: proteinTarget,
      unit: "g",
      icon: Beef,
      strokeHex: "#06B6D4",
      barClass: "bg-cyan-500",
      iconWrapClass:
        "border-cyan-200/70 bg-cyan-50 text-cyan-600 dark:border-cyan-500/25 dark:bg-cyan-500/10 dark:text-cyan-400",
      pillClass:
        "bg-cyan-50/80 text-cyan-700 border-cyan-200/70 dark:bg-cyan-500/10 dark:text-cyan-300 dark:border-cyan-500/20",
    },
    {
      name: "Carbohydrates",
      consumed: carbohydrates,
      target: carbohydratesTarget,
      unit: "g",
      icon: Wheat,
      strokeHex: "#F59E0B",
      barClass: "bg-amber-500",
      iconWrapClass:
        "border-amber-200/70 bg-amber-50 text-amber-600 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400",
      pillClass:
        "bg-amber-50/80 text-amber-700 border-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
    },
    {
      name: "Fats",
      consumed: fats,
      target: fatsTarget,
      unit: "g",
      icon: Droplets,
      strokeHex: "#F43F5E",
      barClass: "bg-rose-500",
      iconWrapClass:
        "border-rose-200/70 bg-rose-50 text-rose-600 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-400",
      pillClass:
        "bg-rose-50/80 text-rose-700 border-rose-200/70 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20",
    },
    {
      name: "Fiber",
      consumed: fiber,
      target: fiberTarget,
      unit: "g",
      icon: Sprout,
      strokeHex: "#10B981",
      barClass: "bg-emerald-500",
      iconWrapClass:
        "border-emerald-200/70 bg-emerald-50 text-emerald-600 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400",
      pillClass:
        "bg-emerald-50/80 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20",
    },
  ];

  const miniRadius = 17;
  const miniCircumference = 2 * Math.PI * miniRadius;

  return (
    <section aria-label="Macronutrient Overview">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {nutrients.map((nutrient) => {
          const Icon = nutrient.icon;
          const rawPct =
            nutrient.target > 0
              ? (nutrient.consumed / nutrient.target) * 100
              : 0;
          const clampedPct = Math.min(Math.max(rawPct, 0), 100);
          const dashOffset =
            miniCircumference - (clampedPct / 100) * miniCircumference;

          const remaining = nutrient.target - nutrient.consumed;
          const remainingLabel =
            remaining > 0
              ? `${Number.isInteger(remaining) ? remaining : remaining.toFixed(1)}${nutrient.unit} left`
              : remaining < 0
                ? `+${Number.isInteger(Math.abs(remaining)) ? Math.abs(remaining) : Math.abs(remaining).toFixed(1)}${nutrient.unit} over`
                : "Target hit";

          return (
            <div
              key={nutrient.name}
              className="group rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-md dark:border-white/[0.07] dark:bg-[#111622]/90 dark:hover:border-white/[0.14] dark:hover:bg-[#151B2A]"
            >
              {/* Top Row: Icon + Title + Mini Circular Arc */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${nutrient.iconWrapClass}`}
                  >
                    <Icon size={17} />
                  </div>
                  <h4 className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                    {nutrient.name}
                  </h4>
                </div>

                {/* Mini Radial Progress Arc */}
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 42 42">
                    <circle
                      cx="21"
                      cy="21"
                      r={miniRadius}
                      fill="transparent"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      className="text-slate-100 dark:text-white/[0.07]"
                    />
                    <circle
                      cx="21"
                      cy="21"
                      r={miniRadius}
                      fill="transparent"
                      stroke={nutrient.strokeHex}
                      strokeWidth="3.5"
                      strokeDasharray={miniCircumference}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round"
                      className="transition-all duration-500 ease-out"
                    />
                  </svg>
                  <span className="absolute text-[10px] font-bold text-slate-700 tabular-nums dark:text-slate-200">
                    {Math.round(rawPct)}%
                  </span>
                </div>
              </div>

              {/* Middle Row: Metric Readout & Remaining Pill */}
              <div className="mt-3.5 flex items-baseline justify-between gap-2 tabular-nums">
                <div className="text-xl font-bold text-slate-900 dark:text-white">
                  {nutrient.consumed}
                  <span className="ml-1 text-xs font-medium text-slate-400 dark:text-slate-500">
                    / {nutrient.target} {nutrient.unit}
                  </span>
                </div>

                <span
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${nutrient.pillClass}`}
                >
                  {remainingLabel}
                </span>
              </div>

              {/* Sleek Linear Progress Accent */}
              <div
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]"
                role="progressbar"
                aria-label={`${nutrient.name} progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(clampedPct)}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${nutrient.barClass}`}
                  style={{ width: `${clampedPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default MacroNutrientCards;