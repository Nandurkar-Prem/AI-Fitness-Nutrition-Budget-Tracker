import { useMemo } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from "recharts";

import { useTheme } from "../../../context/theme-context";
import type { WeeklyCalorieData } from "../../types/dashboard.types";

interface WeeklyStatisticsProps {
  data: WeeklyCalorieData[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: WeeklyCalorieData }>;
}

const CustomWeeklyTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (!active || !payload || !payload.length) return null;

  const item = payload[0].payload;
  const diff = item.consumedCalories - item.maintenanceCalories;
  const isSurplus = diff > 0;

  return (
    <div className="min-w-[180px] rounded-xl border border-slate-200/90 bg-white/95 p-3 text-xs shadow-xl backdrop-blur-md dark:border-white/[0.1] dark:bg-[#131926]/95 dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
      <div className="mb-2 flex items-center justify-between gap-4 border-b border-slate-100 pb-2 dark:border-white/[0.07]">
        <span className="font-semibold text-slate-900 dark:text-white">
          {item.day} • {item.date.slice(5)}
        </span>
        <span
          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${
            isSurplus
              ? "border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
              : "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
          }`}
        >
          {isSurplus ? "Surplus" : "Deficit"}
        </span>
      </div>

      <div className="space-y-1.5 tabular-nums">
        <div className="flex items-center justify-between">
          <span className="text-slate-500 dark:text-slate-400">Intake</span>
          <span className="font-semibold text-slate-900 dark:text-white">
            {item.consumedCalories.toLocaleString("en-IN")} kcal
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500 dark:text-slate-400">Target</span>
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {item.maintenanceCalories.toLocaleString("en-IN")} kcal
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-1.5 dark:border-white/[0.07]">
          <span className="text-slate-500 dark:text-slate-400">Variance</span>
          <span
            className={`font-semibold ${
              isSurplus
                ? "text-amber-600 dark:text-amber-400"
                : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {diff > 0 ? `+${diff.toLocaleString("en-IN")}` : diff.toLocaleString("en-IN")} kcal
          </span>
        </div>
      </div>
    </div>
  );
};

export default function WeeklyStatistics({ data }: WeeklyStatisticsProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const stats = useMemo(() => {
    const recordedDays = data.filter((day) => day.consumedCalories > 0);
    const totalDays = recordedDays.length;

    const totalConsumed = recordedDays.reduce(
      (sum, day) => sum + day.consumedCalories,
      0
    );
    const totalTarget = recordedDays.reduce(
      (sum, day) => sum + day.maintenanceCalories,
      0
    );

    const averageIntake =
      totalDays > 0 ? Math.round(totalConsumed / totalDays) : 0;
    const netDifference = totalConsumed - totalTarget;

    const targetValue =
      recordedDays[0]?.maintenanceCalories ?? 2000;

    const deficitDays = recordedDays.filter(
      (day) => day.consumedCalories < day.maintenanceCalories
    ).length;
    const surplusDays = recordedDays.filter(
      (day) => day.consumedCalories > day.maintenanceCalories
    ).length;
    const maintenanceDays = recordedDays.filter(
      (day) => day.consumedCalories === day.maintenanceCalories
    ).length;

    const maxIntake = Math.max(
      ...recordedDays.map((d) => d.consumedCalories),
      targetValue
    );
    const yAxisMax = Math.ceil((maxIntake + 300) / 500) * 500;

    return {
      totalDays,
      averageIntake,
      netDifference,
      targetValue,
      deficitDays,
      surplusDays,
      maintenanceDays,
      yAxisMax,
    };
  }, [data]);

  const isNetSurplus = stats.netDifference > 0;

  return (
    <section className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-colors duration-200 dark:border-white/[0.07] dark:bg-[#111622]/95 dark:shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
      <div>
        {/* Header & Summary Pills */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-white/[0.06]">
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">
              Weekly Calorie Analytics
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Daily intake vs. {stats.targetValue.toLocaleString("en-IN")} kcal target
            </p>
          </div>

          {stats.totalDays > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="rounded-lg border border-slate-200/80 bg-slate-50/90 px-2.5 py-1.5 text-xs dark:border-white/[0.08] dark:bg-white/[0.04]">
                <span className="mr-1.5 text-slate-500 dark:text-slate-400">
                  Weekly Avg:
                </span>
                <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
                  {stats.averageIntake.toLocaleString("en-IN")} kcal
                </span>
              </div>

              <div
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums ${
                  isNetSurplus
                    ? "border-amber-200/80 bg-amber-50/80 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                    : "border-emerald-200/80 bg-emerald-50/80 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                }`}
              >
                {isNetSurplus ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                <span>
                  {stats.netDifference > 0 ? "+" : ""}
                  {stats.netDifference.toLocaleString("en-IN")} kcal{" "}
                  {isNetSurplus ? "Surplus" : "Deficit"}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Chart Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 pt-3.5 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
              Deficit / Within Target
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
              Calorie Surplus
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
            <span className="w-4 border-t-2 border-dashed border-slate-400 dark:border-slate-500" />
            {stats.targetValue.toLocaleString("en-IN")} kcal Target
          </span>
        </div>
      </div>

      {/* Bar Chart */}
      {stats.totalDays === 0 ? (
        <div className="flex h-[260px] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          No recorded calorie data available for this week.
        </div>
      ) : (
        <>
          <div className="h-[275px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 14, right: 10, left: -16, bottom: 4 }}
                barCategoryGap="26%"
              >
                <defs>
                  <linearGradient id="emeraldBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={1} />
                    <stop offset="100%" stopColor="#047857" stopOpacity={0.85} />
                  </linearGradient>
                  <linearGradient id="amberBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FBBF24" stopOpacity={1} />
                    <stop offset="100%" stopColor="#D97706" stopOpacity={0.88} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? "rgba(255,255,255,0.06)" : "#EEF2F6"}
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: isDark ? "#94A3B8" : "#64748B",
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                  dy={6}
                />

                <YAxis
                  domain={[0, stats.yAxisMax]}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: isDark ? "#64748B" : "#94A3B8",
                    fontSize: 11,
                  }}
                  tickFormatter={(v: number) =>
                    v === 0 ? "0" : `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`
                  }
                />

                <Tooltip
                  content={<CustomWeeklyTooltip />}
                  cursor={{
                    fill: isDark
                      ? "rgba(255,255,255,0.04)"
                      : "rgba(15,23,42,0.04)",
                    radius: 8,
                  }}
                />

                <ReferenceLine
                  y={stats.targetValue}
                  stroke={isDark ? "#64748B" : "#94A3B8"}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />

                <Bar
                  dataKey="consumedCalories"
                  radius={[8, 8, 2, 2]}
                  maxBarSize={42}
                >
                  {data.map((entry, idx) => {
                    const isSurplus =
                      entry.consumedCalories > entry.maintenanceCalories;
                    return (
                      <Cell
                        key={`bar-${entry.date}-${idx}`}
                        fill={
                          isSurplus
                            ? "url(#amberBarGrad)"
                            : "url(#emeraldBarGrad)"
                        }
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Compact Weekly Balance Strip */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
            <div className="flex items-center gap-4 tabular-nums">
              <span>
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {stats.deficitDays}
                </strong>{" "}
                Deficit days
              </span>
              <span>
                <strong className="text-cyan-600 dark:text-cyan-400">
                  {stats.maintenanceDays}
                </strong>{" "}
                On-target
              </span>
              <span>
                <strong className="text-amber-600 dark:text-amber-400">
                  {stats.surplusDays}
                </strong>{" "}
                Surplus days
              </span>
            </div>
            <span className="font-medium text-slate-400 dark:text-slate-500">
              {stats.totalDays} of 7 days logged
            </span>
          </div>
        </>
      )}
    </section>
  );
}