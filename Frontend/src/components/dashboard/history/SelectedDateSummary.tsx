
import {
  Flame,
  Beef,
  Wheat,
  Droplets,
  Sprout,
} from "lucide-react";

interface SelectedDateSummaryProps {
  selectedDate: string;
  hasLoggedMeals: boolean;
  consumedCalories: number;
  dailyTargetCalories: number;
  maintenanceCalories: number;
  macros: {
    protein: number;
    carbohydrates: number;
    fats: number;
    fiber: number;
  };
}

export default function SelectedDateSummary({
  selectedDate,
  hasLoggedMeals,
  consumedCalories,
  dailyTargetCalories,
  maintenanceCalories,
  macros,
}: SelectedDateSummaryProps) {
  const remainingCalories = Math.max(
    dailyTargetCalories - consumedCalories,
    0
  );

  const targetPercentage =
    dailyTargetCalories > 0
      ? Math.round(
          (consumedCalories / dailyTargetCalories) * 100
        )
      : 0;

  const maintenanceDifference =
    consumedCalories - maintenanceCalories;

  const selectedDateLabel = selectedDate
    ? new Date(
        Number(selectedDate.slice(0, 4)),
        Number(selectedDate.slice(5, 7)) - 1,
        Number(selectedDate.slice(8, 10))
      ).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Selected date";

  const macroItems = [
    {
      label: "Protein",
      value: macros.protein,
      icon: Beef,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
    {
      label: "Carbs",
      value: macros.carbohydrates,
      icon: Wheat,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      label: "Fats",
      value: macros.fats,
      icon: Droplets,
      color: "text-rose-600",
      background: "bg-rose-50",
    },
    {
      label: "Fiber",
      value: macros.fiber,
      icon: Sprout,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
  ];

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Daily Nutrition Summary
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {selectedDateLabel}
        </p>
      </div>

      {!hasLoggedMeals && (
        <div className="mb-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          No meals have been logged for this date.
        </div>
      )}

      <div className="rounded-xl bg-emerald-50 p-4">
        <div className="flex items-center gap-2 text-sm text-emerald-800">
          <Flame size={18} />
          Calories consumed
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-bold text-gray-900">
            {consumedCalories.toLocaleString("en-IN")}
          </span>
          <span className="text-sm text-gray-500">
            / {dailyTargetCalories.toLocaleString("en-IN")} kcal
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-emerald-100">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
            style={{
              width: `${Math.min(targetPercentage, 100)}%`,
            }}
          />
        </div>

        <div className="mt-2 flex justify-between text-xs text-gray-600">
          <span>{targetPercentage}% of daily target</span>
          <span>
            {remainingCalories.toLocaleString("en-IN")} kcal remaining
          </span>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-gray-100 p-4">
        <p className="text-sm font-medium text-gray-700">
          Compared with maintenance calories
        </p>

        <p className="mt-2 text-xl font-semibold text-gray-900">
          {maintenanceDifference > 0
            ? `${maintenanceDifference.toLocaleString("en-IN")} kcal surplus`
            : maintenanceDifference < 0
              ? `${Math.abs(maintenanceDifference).toLocaleString("en-IN")} kcal deficit`
              : "At maintenance"}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          Maintenance: {maintenanceCalories.toLocaleString("en-IN")} kcal
        </p>
      </div>

      <div className="mt-5">
        <h3 className="mb-3 text-sm font-semibold text-gray-800">
          Macronutrients
        </h3>

        <div className="grid grid-cols-2 gap-3">
          {macroItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-gray-100 p-3"
              >
                <div className="flex items-center gap-2">
                  <div className={`rounded-lg p-2 ${item.background}`}>
                    <Icon size={16} className={item.color} />
                  </div>

                  <span className="text-sm text-gray-500">
                    {item.label}
                  </span>
                </div>

                <p className="mt-3 text-xl font-semibold text-gray-900">
                  {item.value} g
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
