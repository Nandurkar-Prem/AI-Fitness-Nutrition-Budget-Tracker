
import { Link } from "react-router-dom";
import {
  Coffee,
  Sun,
  Moon,
  Cookie,
  Utensils,
  ArrowRight,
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
    color: string;
    background: string;
  }
> = {
  BREAKFAST: {
    label: "Breakfast",
    icon: Coffee,
    color: "text-amber-600",
    background: "bg-amber-50",
  },
  LUNCH: {
    label: "Lunch",
    icon: Sun,
    color: "text-orange-600",
    background: "bg-orange-50",
  },
  DINNER: {
    label: "Dinner",
    icon: Moon,
    color: "text-indigo-600",
    background: "bg-indigo-50",
  },
  SNACK: {
    label: "Snacks",
    icon: Cookie,
    color: "text-emerald-600",
    background: "bg-emerald-50",
  },
};

export default function TodaysMeals({
  meals,
  selectedDate,
}: TodaysMealsProps) {
  const sortedMeals = [...meals].sort((a, b) =>
    a.time.localeCompare(b.time)
  );

  const formattedDate = new Date(
    Number(selectedDate.slice(0, 4)),
    Number(selectedDate.slice(5, 7)) - 1,
    Number(selectedDate.slice(8, 10))
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Meals
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Food logged on {formattedDate}
          </p>
        </div>

        <Link
          to="/meals"
          className="flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-800"
        >
          View all
          <ArrowRight size={16} />
        </Link>
      </div>

      {sortedMeals.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-gray-50 px-4 py-10 text-center">
          <div className="mb-3 rounded-full bg-white p-3">
            <Utensils size={24} className="text-gray-400" />
          </div>

          <h3 className="font-medium text-gray-800">
            No meals logged
          </h3>

          <p className="mt-1 max-w-xs text-sm text-gray-500">
            No meals were recorded for this date.
          </p>

          <Link
            to="/meals"
            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
          >
            Log a meal
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedMeals.map((meal) => {
            const config = mealConfig[meal.type];
            const Icon = config.icon;

            return (
              <div
                key={meal.id}
                className="rounded-xl border border-gray-100 p-4 transition hover:border-emerald-100"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`rounded-xl p-2.5 ${config.background}`}>
                      <Icon size={20} className={config.color} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {meal.name || config.label}
                      </h3>

                      <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                        <Clock size={12} />
                        {meal.time}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {meal.totalCalories.toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-gray-500">kcal</p>
                  </div>
                </div>

                {meal.items.length > 0 && (
                  <div className="mt-3 border-t border-gray-100 pt-3">
                    <div className="flex flex-wrap gap-2">
                      {meal.items.map((item) => (
                        <span
                          key={item.id}
                          className="rounded-lg bg-gray-50 px-2.5 py-1.5 text-xs text-gray-600"
                        >
                          {item.name} · {item.quantity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {sortedMeals.length > 0 && (
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="text-sm text-gray-500">
            Total meals logged
          </span>
          <span className="font-semibold text-gray-800">
            {sortedMeals.length}
          </span>
        </div>
      )}
    </section>
  );
}
