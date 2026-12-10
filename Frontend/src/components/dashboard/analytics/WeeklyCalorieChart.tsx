import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import type { WeeklyCalorieData }  from "../../../components/types/dashboard.types";

interface WeeklyCalorieChartProps {
  data: WeeklyCalorieData[];
}

interface GoalBarShapeProps {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  height?: number | string;
  payload?: WeeklyCalorieData;
}

// Custom bar: rounded top. Green = surplus, red = deficit, yellow = exactly at maintenance
function GoalAwareBar({ x, y, width, height, payload }: GoalBarShapeProps) {
  const bx = Number(x);
  const by = Number(y);
  const bw = Number(width);
  const bh = Number(height);

  if (!payload || !(bw > 0) || !(bh > 0)) return null;

  const { consumedCalories, maintenanceCalories } = payload;
  const status =
    consumedCalories > maintenanceCalories
      ? "surplus"
      : consumedCalories < maintenanceCalories
        ? "deficit"
        : "maintenance";

  const fill =
    status === "surplus"
      ? "url(#consumedGradient)"
      : status === "deficit"
        ? "url(#deficitGradient)"
        : "url(#maintainGradient)";

  const glow =
    status === "surplus"
      ? "drop-shadow(0 4px 8px rgba(5, 150, 105, 0.35))"
      : status === "deficit"
        ? "drop-shadow(0 4px 8px rgba(244, 63, 94, 0.35))"
        : "drop-shadow(0 4px 8px rgba(234, 179, 8, 0.4))";
  const r = Math.min(10, bw / 2, bh);

  const path = `M${bx},${by + bh} L${bx},${by + r} A${r},${r} 0 0 1 ${bx + r},${by} L${bx + bw - r},${by} A${r},${r} 0 0 1 ${bx + bw},${by + r} L${bx + bw},${by + bh} Z`;

  return (
    <path
      d={path}
      fill={fill}
      style={{ filter: glow }}
    />
  );
}

export default function WeeklyCalorieChart({
  data,
}: WeeklyCalorieChartProps) {
  return (
    <section className="group relative overflow-hidden rounded-3xl border border-emerald-100/70 bg-gradient-to-br from-white via-white to-emerald-50/60 p-6 shadow-[0_10px_40px_-12px_rgba(5,150,105,0.25)] ring-1 ring-black/[0.02] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-12px_rgba(5,150,105,0.35)]">
      {/* Decorative ambient glows */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-emerald-300/20 blur-3xl transition-opacity duration-500 group-hover:opacity-80" />
      <div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-amber-200/25 blur-3xl" />

      {/* Header */}
      <div className="relative mb-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M3 3v18h18" />
              <rect x="7" y="12" width="3" height="6" rx="1" />
              <rect x="12" y="8" width="3" height="10" rx="1" />
              <rect x="17" y="5" width="3" height="13" rx="1" />
            </svg>
          </div>

          <div>
            <h2 className="bg-gradient-to-r from-gray-900 via-gray-800 to-emerald-800 bg-clip-text text-xl font-bold tracking-tight text-transparent">
              Weekly Calorie Intake
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-gray-500">
              Compare your daily intake with maintenance calories
            </p>
          </div>
        </div>

        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50/80 px-3 py-1 text-xs font-medium text-emerald-700 backdrop-blur sm:inline-flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          This week
        </span>
      </div>

      {data.length === 0 ? (
        <div className="relative flex h-72 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-emerald-200 bg-white/60 text-sm text-gray-500 backdrop-blur-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M3 3v18h18" />
              <path d="M7 15l4-4 3 3 5-6" />
            </svg>
          </div>
          No weekly analytics available.
        </div>
      ) : (
        <>
        <div className="relative h-72 w-full rounded-2xl bg-white/50 p-2 ring-1 ring-emerald-100/60 backdrop-blur-sm">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="consumedGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34D399" stopOpacity={1} />
                  <stop offset="55%" stopColor="#059669" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#047857" stopOpacity={0.85} />
                </linearGradient>

                <linearGradient id="deficitGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FB7185" stopOpacity={1} />
                  <stop offset="55%" stopColor="#F43F5E" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#BE123C" stopOpacity={0.88} />
                </linearGradient>

                <linearGradient id="maintainGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FDE047" stopOpacity={1} />
                  <stop offset="55%" stopColor="#FACC15" stopOpacity={0.97} />
                  <stop offset="100%" stopColor="#CA8A04" stopOpacity={0.9} />
                </linearGradient>

                <linearGradient id="maintenanceGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FBBF24" />
                  <stop offset="100%" stopColor="#F97316" />
                </linearGradient>

                <filter id="lineGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <CartesianGrid
                strokeDasharray="3 6"
                vertical={false}
                stroke="#D1FAE5"
              />

              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 500 }}
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 11 }}
                tickFormatter={(value: number) => `${value}`}
                width={45}
              />

              <Tooltip
                cursor={{ fill: "rgba(16, 185, 129, 0.08)", radius: 8 }}
                formatter={(value, name) => [
                  `${Number(value).toLocaleString("en-IN")} kcal`,
                  name === "consumedCalories"
                    ? "Consumed"
                    : "Maintenance",
                ]}
                labelFormatter={(label) => `Day: ${label}`}
                contentStyle={{
                  borderRadius: "16px",
                  border: "1px solid rgba(167, 243, 208, 0.8)",
                  background: "rgba(255, 255, 255, 0.92)",
                  backdropFilter: "blur(10px)",
                  boxShadow: "0 12px 30px -8px rgba(5, 150, 105, 0.3)",
                  padding: "10px 14px",
                  fontSize: "12px",
                }}
                labelStyle={{
                  color: "#065F46",
                  fontWeight: 700,
                  marginBottom: "4px",
                }}
                itemStyle={{ color: "#374151", fontWeight: 500 }}
              />

              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{
                  fontSize: "12px",
                  paddingBottom: "15px",
                  fontWeight: 500,
                  color: "#4B5563",
                }}
                formatter={(value) =>
                  value === "consumedCalories"
                    ? "Consumed"
                    : "Maintenance"
                }
              />

              <Bar
                dataKey="consumedCalories"
                name="consumedCalories"
                fill="url(#consumedGradient)"
                shape={(props: unknown) => (
                  <GoalAwareBar {...(props as GoalBarShapeProps)} />
                )}
                maxBarSize={38}
                animationDuration={900}
                animationEasing="ease-out"
              />

              <Line
                type="monotone"
                dataKey="maintenanceCalories"
                name="maintenanceCalories"
                stroke="url(#maintenanceGradient)"
                strokeWidth={3.5}
                strokeDasharray="1 8"
                strokeLinecap="round"
                dot={false}
                activeDot={{
                  r: 6,
                  fill: "#F59E0B",
                  stroke: "#FFFFFF",
                  strokeWidth: 3,
                }}
                style={{ filter: "url(#lineGlow)" }}
                animationDuration={1200}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Goal key */}
        <div className="relative mt-4 flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-600" />
            Surplus
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-100 bg-rose-50 px-3 py-1 text-rose-700">
            <span className="h-2 w-2 rounded-full bg-gradient-to-b from-rose-400 to-rose-600" />
            Deficit
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-200 bg-yellow-50 px-3 py-1 text-yellow-700">
            <span className="h-2 w-2 rounded-full bg-gradient-to-b from-yellow-300 to-yellow-500" />
            At maintenance
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-100 bg-amber-50 px-3 py-1 text-amber-700">
            <span className="flex gap-0.5">
              <span className="h-1 w-1 rounded-full bg-amber-500" />
              <span className="h-1 w-1 rounded-full bg-amber-500" />
              <span className="h-1 w-1 rounded-full bg-amber-500" />
            </span>
            Daily goal line
          </span>
        </div>
        </>
      )}
    </section>
  );
}