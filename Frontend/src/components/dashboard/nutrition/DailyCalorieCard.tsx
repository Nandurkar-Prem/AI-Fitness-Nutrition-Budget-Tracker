import { Flame, Target, TrendingDown, TrendingUp } from "lucide-react";

interface DailyCalorieCardProps {
  consumedCalories: number;
  dailyRequirement: number;
  // Optional props to power the segmented macro bar & subtitle
  proteinGrams?: number;
  carbsGrams?: number;
  fatsGrams?: number;
  mealsCount?: number;
  lastUpdated?: string;
}

const DailyCalorieCard = ({
  consumedCalories,
  dailyRequirement,
  proteinGrams,
  carbsGrams,
  fatsGrams,
  mealsCount,
  lastUpdated = "Updated today",
}: DailyCalorieCardProps) => {
  const remainingCalories = dailyRequirement - consumedCalories;
  const isSurplus = remainingCalories < 0;
  const isOnTarget = remainingCalories === 0;

  const rawPercentage =
    dailyRequirement > 0 ? (consumedCalories / dailyRequirement) * 100 : 0;
  const clampedPercentage = Math.min(Math.max(rawPercentage, 0), 100);

  // Macro calorie breakdown (4 kcal/g protein & carbs, 9 kcal/g fats)
  const hasMacros =
    proteinGrams !== undefined &&
    carbsGrams !== undefined &&
    fatsGrams !== undefined &&
    dailyRequirement > 0;

  const proteinKcal = hasMacros ? Math.round((proteinGrams ?? 0) * 4) : 0;
  const carbsKcal = hasMacros ? Math.round((carbsGrams ?? 0) * 4) : 0;
  const fatsKcal = hasMacros
    ? Math.max(0, consumedCalories - proteinKcal - carbsKcal)
    : 0;

  const scaleFactor =
    consumedCalories > dailyRequirement && consumedCalories > 0
      ? dailyRequirement / consumedCalories
      : 1;

  const proteinPct = hasMacros
    ? ((proteinKcal * scaleFactor) / dailyRequirement) * 100
    : 0;
  const carbsPct = hasMacros
    ? ((carbsKcal * scaleFactor) / dailyRequirement) * 100
    : 0;
  const fatsPct = hasMacros
    ? ((fatsKcal * scaleFactor) / dailyRequirement) * 100
    : 0;

  // Circular SVG gauge geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (clampedPercentage / 100) * circumference;

  const StatusIcon = isSurplus ? TrendingUp : TrendingDown;

  const statusText = isSurplus
    ? "Calorie Surplus"
    : isOnTarget
      ? "Target Achieved"
      : `${Math.round(rawPercentage)}% Complete`;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03),0_10px_28px_rgba(15,23,42,0.03)] transition-colors duration-200 sm:p-6 dark:border-white/[0.07] dark:bg-[#111622]/95 dark:shadow-[0_10px_34px_rgba(0,0,0,0.35)]">
      {/* Subtle dark-mode corner accent glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 hidden h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl dark:block"
      />

      <div className="relative flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
        {/* LEFT BLOCK: Hero Readout & Segmented Allocation Bar */}
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200/70 bg-emerald-50/90 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Flame className="h-3.5 w-3.5" />
              <span>Daily Calorie Budget</span>
            </div>

            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              {lastUpdated}
            </span>
          </div>

          {/* Primary Numeric Readout */}
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
            <div className="text-3xl font-bold leading-none tracking-tight text-slate-900 tabular-nums sm:text-[36px] dark:text-white">
              {consumedCalories.toLocaleString("en-IN")}{" "}
              <span className="text-xl font-medium text-slate-400 sm:text-2xl dark:text-slate-500">
                / {dailyRequirement.toLocaleString("en-IN")} kcal
              </span>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                isSurplus
                  ? "border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                  : "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
              }`}
            >
              <StatusIcon size={13} />
              {statusText}
            </span>
          </div>

          {/* Segmented Horizontal Progress Bar */}
          <div className="max-w-2xl space-y-2.5 pt-1">
            <div
              className="flex h-3 w-full overflow-hidden rounded-full border border-slate-200/70 bg-slate-100 p-0.5 dark:border-white/[0.06] dark:bg-white/[0.05]"
              role="progressbar"
              aria-label="Daily calorie progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(clampedPercentage)}
            >
              {hasMacros ? (
                <>
                  <div
                    style={{ width: `${proteinPct}%` }}
                    className="h-full rounded-l-full bg-cyan-500 transition-all duration-500 dark:shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                    title={`Protein: ${proteinKcal} kcal`}
                  />
                  <div
                    style={{ width: `${carbsPct}%` }}
                    className="h-full border-l border-white/60 bg-amber-500 transition-all duration-500 dark:border-[#111622]"
                    title={`Carbs: ${carbsKcal} kcal`}
                  />
                  <div
                    style={{ width: `${fatsPct}%` }}
                    className="h-full rounded-r-full border-l border-white/60 bg-emerald-600 transition-all duration-500 dark:border-[#111622] dark:bg-emerald-500"
                    title={`Fats & Other: ${fatsKcal} kcal`}
                  />
                </>
              ) : (
                <div
                  style={{ width: `${clampedPercentage}%` }}
                  className={`h-full rounded-full transition-all duration-500 ${
                    isSurplus
                      ? "bg-gradient-to-r from-amber-500 to-orange-500"
                      : "bg-gradient-to-r from-cyan-500 via-emerald-500 to-teal-400"
                  }`}
                />
              )}
            </div>

            {/* Bar Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              {hasMacros ? (
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-cyan-500" />
                    Protein ({proteinKcal} kcal)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    Carbs ({carbsKcal} kcal)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Fats &amp; Fiber ({fatsKcal} kcal)
                  </span>
                </div>
              ) : (
                <span>Daily energy intake progress</span>
              )}

              <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                {isSurplus
                  ? `${Math.abs(remainingCalories).toLocaleString("en-IN")} kcal over target`
                  : `${remainingCalories.toLocaleString("en-IN")} kcal remaining`}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT BLOCK: 3 Metric Sub-tiles + Illuminated Radial Gauge */}
        <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center lg:gap-5">
          <div className="grid flex-1 grid-cols-3 gap-2.5 sm:gap-3">
            {/* Consumed Tile */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-3 dark:border-white/[0.06] dark:bg-white/[0.03]">
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Consumed
              </span>
              <span className="mt-1 block text-base font-bold text-slate-900 tabular-nums dark:text-white">
                {consumedCalories.toLocaleString("en-IN")}{" "}
                <span className="text-[11px] font-normal text-slate-400">
                  kcal
                </span>
              </span>
              <span className="mt-1 block text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                {mealsCount !== undefined ? `${mealsCount} meals logged` : "Logged today"}
              </span>
            </div>

            {/* Daily Target Tile */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-3 dark:border-white/[0.06] dark:bg-white/[0.03]">
              <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Target size={11} className="text-slate-400" />
                <span>Target</span>
              </div>
              <span className="mt-1 block text-base font-bold text-slate-900 tabular-nums dark:text-white">
                {dailyRequirement.toLocaleString("en-IN")}{" "}
                <span className="text-[11px] font-normal text-slate-400">
                  kcal
                </span>
              </span>
              <span className="mt-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Daily goal
              </span>
            </div>

            {/* Remaining / Surplus Tile */}
            <div
              className={`rounded-xl border px-3.5 py-3 ${
                isSurplus
                  ? "border-amber-200/80 bg-amber-50/70 dark:border-amber-500/25 dark:bg-amber-500/10"
                  : "border-emerald-200/80 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-500/10"
              }`}
            >
              <span
                className={`block text-[11px] font-medium ${
                  isSurplus
                    ? "text-amber-800 dark:text-amber-300"
                    : "text-emerald-800 dark:text-emerald-300"
                }`}
              >
                {isSurplus ? "Surplus" : "Remaining"}
              </span>
              <span
                className={`mt-1 block text-base font-bold tabular-nums ${
                  isSurplus
                    ? "text-amber-900 dark:text-amber-200"
                    : "text-emerald-900 dark:text-emerald-200"
                }`}
              >
                {Math.abs(remainingCalories).toLocaleString("en-IN")}{" "}
                <span className="text-[11px] font-normal opacity-75">kcal</span>
              </span>
              <span
                className={`mt-1 block text-[11px] font-medium ${
                  isSurplus
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-emerald-700 dark:text-emerald-400"
                }`}
              >
                {isSurplus
                  ? "Above limit"
                  : `${Math.max(0, Math.round(100 - rawPercentage))}% available`}
              </span>
            </div>
          </div>

          {/* Circular Progress Gauge */}
          <div className="flex items-center justify-center sm:pl-1">
            <div className="relative flex h-[132px] w-[132px] items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132">
                <defs>
                  <linearGradient
                    id="calorieRingGradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor={isSurplus ? "#F59E0B" : "#06B6D4"}
                    />
                    <stop
                      offset="100%"
                      stopColor={isSurplus ? "#EA580C" : "#10B981"}
                    />
                  </linearGradient>
                </defs>

                {/* Track */}
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-100 dark:text-white/[0.07]"
                />

                {/* Illuminated Active Arc */}
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="transparent"
                  stroke="url(#calorieRingGradient)"
                  strokeWidth="10"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out dark:drop-shadow-[0_0_8px_rgba(16,185,129,0.45)]"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold leading-none text-slate-900 tabular-nums dark:text-white">
                  {Math.round(rawPercentage)}%
                </span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Reached
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DailyCalorieCard;