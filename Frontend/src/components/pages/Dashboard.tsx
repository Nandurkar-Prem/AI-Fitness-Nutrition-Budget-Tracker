import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, RefreshCw } from "lucide-react";

import DailyCalorieCard from "../dashboard/nutrition/DailyCalorieCard";
import MacroNutrientCards from "../dashboard/nutrition/MacroNutrientCards";
import WeeklyStatistics from "../dashboard/analytics/WeeklyStatistics";
import NutritionCalendar from "../dashboard/history/NutritionCalendar";
import TodaysMeals from "../dashboard/overview/TodayMeals";
import AINutritionInsight from "../dashboard/overview/AINutritionInsight";

import { useDashboard } from "../../hooks/useDashboard";
import { toLocalDateKey } from "../../services/nutrition.service";

export default function Dashboard() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    toLocalDateKey()
  );

  const {
    todayKey,
    records,
    nutrition,
    weeklyData,
    macroTargets,
    aiInsight,
    isLoading,
    isError,
    error,
    refetch,
  } = useDashboard(selectedDate);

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

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-44 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-white/[0.06]" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-white/[0.06]"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl bg-slate-200/80 xl:col-span-7 dark:bg-white/[0.06]" />
          <div className="h-80 animate-pulse rounded-2xl bg-slate-200/80 xl:col-span-5 dark:bg-white/[0.06]" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs dark:border-rose-500/25 dark:bg-[#111622]">
        <AlertTriangle
          size={28}
          className="text-rose-500 dark:text-rose-400"
        />
        <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
          Could not load your Dashboard
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {error instanceof Error
            ? error.message
            : "Something went wrong while fetching your meal history."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950"
        >
          <RefreshCw size={14} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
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
        proteinTarget={macroTargets.protein}
        carbohydratesTarget={macroTargets.carbohydrates}
        fatsTarget={macroTargets.fats}
        fiberTarget={macroTargets.fiber}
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
            records={records}
          />
        </div>
      </div>

      {/* 4. MEAL SUMMARY (7 COLS) + AI NUTRITION INSIGHT (5 COLS) */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <TodaysMeals meals={nutrition.meals} selectedDate={selectedDate} />
        </div>

        <div className="xl:col-span-5">
          <AINutritionInsight
            insight={aiInsight}
            onQuickLog={() => navigate("/nutrition")}
          />
        </div>
      </div>
    </div>
  );
}