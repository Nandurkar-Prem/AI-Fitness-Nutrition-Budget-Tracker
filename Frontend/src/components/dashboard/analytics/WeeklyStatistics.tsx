
import {
  Flame,
  TrendingDown,
  TrendingUp,
  Target,
} from "lucide-react";

import type { WeeklyCalorieData } from "../../../components/types/dashboard.types";

interface WeeklyStatisticsProps {
  data: WeeklyCalorieData[];
}

export default function WeeklyStatistics({
  data,
}: WeeklyStatisticsProps) {
  const recordedDays = data.filter(
    (day) => day.consumedCalories > 0
  );

  const totalDays = recordedDays.length;

  const totalConsumed = recordedDays.reduce(
    (total, day) => total + day.consumedCalories,
    0
  );

  const totalMaintenance = recordedDays.reduce(
    (total, day) => total + day.maintenanceCalories,
    0
  );

  const averageIntake =
    totalDays > 0 ? Math.round(totalConsumed / totalDays) : 0;

  const netDifference = totalConsumed - totalMaintenance;

  const deficitDays = recordedDays.filter(
    (day) => day.consumedCalories < day.maintenanceCalories
  ).length;

  const surplusDays = recordedDays.filter(
    (day) => day.consumedCalories > day.maintenanceCalories
  ).length;

  const maintenanceDays = recordedDays.filter(
    (day) => day.consumedCalories === day.maintenanceCalories
  ).length;

  const statistics = [
    {
      label: "Average Daily Intake",
      value: `${averageIntake.toLocaleString("en-IN")} kcal`,
      icon: Flame,
      color: "text-orange-600",
      background: "bg-orange-50",
    },
    {
      label: "Net Calorie Balance",
      value:
        totalDays === 0
          ? "—"
          : `${netDifference > 0 ? "+" : ""}${netDifference.toLocaleString("en-IN")} kcal`,
      icon: netDifference > 0 ? TrendingUp : TrendingDown,
      color: netDifference > 0 ? "text-amber-600" : "text-emerald-600",
      background: netDifference > 0 ? "bg-amber-50" : "bg-emerald-50",
    },
    {
      label: "Deficit Days",
      value: `${deficitDays} / ${totalDays}`,
      icon: TrendingDown,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
    {
      label: "Surplus Days",
      value: `${surplusDays} / ${totalDays}`,
      icon: Target,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
  ];

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Weekly Statistics
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Your calorie balance over recorded days
        </p>
      </div>

      {totalDays === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          No recorded calorie data available for this week.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {statistics.map((statistic) => {
              const Icon = statistic.icon;

              return (
                <div
                  key={statistic.label}
                  className="rounded-xl border border-gray-100 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className={`rounded-lg p-2 ${statistic.background}`}>
                      <Icon size={19} className={statistic.color} />
                    </div>

                    <p className="text-sm text-gray-500">
                      {statistic.label}
                    </p>
                  </div>

                  <p className="mt-3 text-xl font-semibold text-gray-900">
                    {statistic.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 border-t border-gray-100 pt-4">
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-gray-500">
                Days at maintenance
              </span>
              <span className="font-medium text-gray-800">
                {maintenanceDays} days
              </span>
            </div>

            <div className="flex h-2 overflow-hidden rounded-full bg-gray-100">
              {deficitDays > 0 && (
                <div
                  className="bg-emerald-500"
                  style={{
                    width: `${(deficitDays / totalDays) * 100}%`,
                  }}
                />
              )}

              {maintenanceDays > 0 && (
                <div
                  className="bg-blue-500"
                  style={{
                    width: `${(maintenanceDays / totalDays) * 100}%`,
                  }}
                />
              )}

              {surplusDays > 0 && (
                <div
                  className="bg-amber-500"
                  style={{
                    width: `${(surplusDays / totalDays) * 100}%`,
                  }}
                />
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
              <span>● Deficit: {deficitDays}</span>
              <span>● Maintenance: {maintenanceDays}</span>
              <span>● Surplus: {surplusDays}</span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
