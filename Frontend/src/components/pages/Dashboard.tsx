
import { useState } from "react";
import { CalendarDays, TrendingUp } from "lucide-react";

import DailyCalorieCard from "../dashboard/nutrition/DailyCalorieCard";
import MacroNutrientCards from "../dashboard/nutrition/MacroNutrientCards";

import WeeklyCalorieChart from "../dashboard/analytics/WeeklyCalorieChart";
import WeeklyStatistics from "../dashboard/analytics/WeeklyStatistics";

import NutritionCalendar from "../dashboard/history/NutritionCalendar";
import SelectedDateSummary from "../dashboard/history/SelectedDateSummary";

import TodaysMeals from "../dashboard/overview/TodayMeals";
import AINutritionInsight from "../dashboard/overview/AINutritionInsight";

import {
  getDateOffset,
  mockDailyRecords,
  weeklyData,
  nutritionInsight,
} from "../data/dashboard.mock";

import type { DailyNutritionRecord } from "../types/dashboard.types";

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState(
    () => getDateOffset(0)
  );

  const selectedRecord: DailyNutritionRecord | undefined =
    mockDailyRecords[selectedDate];

  // Fallback for dates without recorded nutrition data.
  const nutrition: DailyNutritionRecord = selectedRecord ?? {
    consumedCalories: 0,
    dailyTargetCalories: 2000,
    maintenanceCalories: 2300,
    macros: {
      protein: 0,
      carbohydrates: 0,
      fats: 0,
      fiber: 0,
    },
    meals: [],
  };

  const hasLoggedMeals = Boolean(
    selectedRecord && selectedRecord.meals.length > 0
  );

  const isToday = selectedDate === getDateOffset(0);

  return (
    <div className="space-y-8">
      {/* Dashboard heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Your fitness, nutrition and budget overview.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <CalendarDays size={17} />

          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </div>

      {/* Daily nutrition */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Daily Nutrition
          </h2>

          <p className="text-sm text-gray-500">
            Your calorie and macronutrient progress
          </p>
        </div>

        <div className="space-y-5">
          <DailyCalorieCard
            consumedCalories={nutrition.consumedCalories}
            dailyRequirement={nutrition.dailyTargetCalories}
          />

          <MacroNutrientCards
            protein={nutrition.macros.protein}
            carbohydrates={nutrition.macros.carbohydrates}
            fats={nutrition.macros.fats}
            fiber={nutrition.macros.fiber}
            proteinTarget={150}
            carbohydratesTarget={250}
            fatsTarget={70}
            fiberTarget={30}
          />
        </div>
      </section>

      {/* Weekly analytics */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-emerald-600" />

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Weekly Analytics
            </h2>

            <p className="text-sm text-gray-500">
              Understand your calorie intake and balance
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <WeeklyCalorieChart data={weeklyData} />
          <WeeklyStatistics data={weeklyData} />
        </div>
      </section>

      {/* Nutrition history */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Nutrition History
          </h2>

          <p className="text-sm text-gray-500">
            Select a date to review your nutrition progress
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <NutritionCalendar
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
          />

          <SelectedDateSummary
            selectedDate={selectedDate}
            hasLoggedMeals={hasLoggedMeals}
            consumedCalories={nutrition.consumedCalories}
            dailyTargetCalories={nutrition.dailyTargetCalories}
            maintenanceCalories={nutrition.maintenanceCalories}
            macros={nutrition.macros}
          />
        </div>
      </section>

      {/* Meals and AI insights */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Daily Overview
          </h2>

          <p className="text-sm text-gray-500">
            Your meals and personalized nutrition guidance
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <TodaysMeals
            meals={nutrition.meals}
            selectedDate={selectedDate}
          />

          <AINutritionInsight
            insight={isToday ? nutritionInsight : null}
          />
        </div>
      </section>
    </div>
  );
}
