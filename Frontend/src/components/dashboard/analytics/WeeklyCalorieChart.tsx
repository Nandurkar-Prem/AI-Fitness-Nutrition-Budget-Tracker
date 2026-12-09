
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

export default function WeeklyCalorieChart({
  data,
}: WeeklyCalorieChartProps) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Weekly Calorie Intake
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Compare your daily intake with maintenance calories
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-72 items-center justify-center text-sm text-gray-500">
          No weekly analytics available.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E7EB"
              />

              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#6B7280", fontSize: 12 }}
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#6B7280", fontSize: 12 }}
                tickFormatter={(value: number) => `${value}`}
                width={45}
              />

              <Tooltip
                formatter={(value, name) => [
                  `${Number(value).toLocaleString("en-IN")} kcal`,
                  name === "consumedCalories"
                    ? "Consumed"
                    : "Maintenance",
                ]}
                labelFormatter={(label) => `Day: ${label}`}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #E5E7EB",
                }}
              />

              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ fontSize: "12px", paddingBottom: "15px" }}
                formatter={(value) =>
                  value === "consumedCalories"
                    ? "Consumed"
                    : "Maintenance"
                }
              />

              <Bar
                dataKey="consumedCalories"
                name="consumedCalories"
                fill="#059669"
                radius={[6, 6, 0, 0]}
                maxBarSize={38}
              />

              <Line
                type="monotone"
                dataKey="maintenanceCalories"
                name="maintenanceCalories"
                stroke="#F59E0B"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
