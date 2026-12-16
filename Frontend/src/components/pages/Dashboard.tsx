import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

import DailyCalorieCard from "../dashboard/nutrition/DailyCalorieCard";
import MacroNutrientCards from "../dashboard/nutrition/MacroNutrientCards";
import WeeklyStatistics from "../dashboard/analytics/WeeklyStatistics";
import NutritionCalendar from "../dashboard/history/NutritionCalendar";
import TodaysMeals from "../dashboard/overview/TodayMeals";
import AINutritionInsight from "../dashboard/overview/AINutritionInsight";

import {
  DEFAULT_MACRO_TARGETS,
  getDateOffset,
  mockDailyRecords,
  weeklyData,
  nutritionInsight,
} from "../data/dashboard.mock";

import type { DailyNutritionRecord } from "../types/dashboard.types";

export default function Dashboard() {
  const todayKey = getDateOffset(0);
  const [selectedDate, setSelectedDate] = useState(() => todayKey);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const selectedRecord: DailyNutritionRecord | undefined =
    mockDailyRecords[selectedDate];

  // Fallback for dates without recorded nutrition data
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

  const isToday = selectedDate === todayKey;

  const selectedDateLabel = isToday
    ? "Updated today"
    : `Viewing ${new Date(
        Number(selectedDate.slice(0, 4)),
        Number(selectedDate.slice(5, 7)) - 1,
        Number(selectedDate.slice(8, 10))
      ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}`;

  return (
    <div className="space-y-5">
      {/* Subtle Toast Notification for Quick Actions */}
      {toastMessage && (
        <div className="animate-fade-in fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl dark:border-white/[0.12] dark:bg-[#161D2C]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. HERO: DAILY CALORIE OVERVIEW */}
      <DailyCalorieCard
        consumedCalories={nutrition.consumedCalories}
        dailyRequirement={nutrition.dailyTargetCalories}
        proteinGrams={nutrition.macros.protein}
        carbsGrams={nutrition.macros.carbohydrates}
        fatsGrams={nutrition.macros.fats}
        mealsCount={nutrition.meals.length}
        lastUpdated={selectedDateLabel}
      />

      {/* 2. MACRONUTRIENT CARDS ROW (4 BALANCED CARDS) */}
      <MacroNutrientCards
        protein={nutrition.macros.protein}
        carbohydrates={nutrition.macros.carbohydrates}
        fats={nutrition.macros.fats}
        fiber={nutrition.macros.fiber}
        proteinTarget={DEFAULT_MACRO_TARGETS.protein}
        carbohydratesTarget={DEFAULT_MACRO_TARGETS.carbohydrates}
        fatsTarget={DEFAULT_MACRO_TARGETS.fats}
        fiberTarget={DEFAULT_MACRO_TARGETS.fiber}
      />

      {/* 3. WEEKLY CALORIE ANALYTICS (7 COLS) + NUTRITION HISTORY CALENDAR (5 COLS) */}
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <WeeklyStatistics data={weeklyData} />
        </div>

        <div className="xl:col-span-5">
          <NutritionCalendar
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
            records={mockDailyRecords}
          />
        </div>
      </div>

      {/* 4. MEAL SUMMARY (7 COLS) + AI NUTRITION INSIGHT (5 COLS) */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <TodaysMeals
            meals={nutrition.meals}
            selectedDate={selectedDate}
          />
        </div>

        <div className="xl:col-span-5">
          <AINutritionInsight
            insight={isToday ? nutritionInsight : null}
            onQuickLog={(mealName) =>
              triggerToast(`Added "${mealName}" to your evening plan`)
            }
          />
        </div>
      </div>
    </div>
  );
}