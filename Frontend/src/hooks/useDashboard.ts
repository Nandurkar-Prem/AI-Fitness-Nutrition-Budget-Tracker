import { useMemo } from "react";

import { useAuth } from "../context/auth-context";
import { useMealsByDateRange } from "./useMeals";
import {
  DEFAULT_NUTRITION_PROFILE,
  formatMealTime,
  toLocalDateKey,
} from "../services/nutrition.service";
import { UNIT_LABELS } from "../components/types/food.types";
import {
  MEAL_TYPE_LABELS,
  type MealResponse,
} from "../components/types/meal.types";
import type {
  DailyNutritionRecord,
  MacroTargets,
  Meal,
  NutritionInsight,
  WeeklyCalorieData,
} from "../components/types/dashboard.types";

const round1 = (val: number) => Math.round(val * 10) / 10;

const parseDateKey = (dateKey: string): Date => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const getPastDateKey = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return toLocalDateKey(d);
};

const getMonthStartKey = (dateKey: string): string => {
  const d = parseDateKey(dateKey);
  return toLocalDateKey(new Date(d.getFullYear(), d.getMonth(), 1));
};

const toDashboardMeal = (meal: MealResponse): Meal => ({
  id: meal.id,
  name: MEAL_TYPE_LABELS[meal.mealType],
  type: meal.mealType,
  time: formatMealTime(meal.mealTime),
  totalCalories: Math.round(Number(meal.nutrition?.totalCalories ?? 0)),
  protein: round1(Number(meal.nutrition?.totalProtein ?? 0)),
  carbs: round1(Number(meal.nutrition?.totalCarbohydrates ?? 0)),
  fats: round1(Number(meal.nutrition?.totalFats ?? 0)),
  items: (meal.mealItems ?? []).map((item) => ({
    id: item.id,
    name: item.foodName,
    quantity: `${Number(item.quantity)} ${
      UNIT_LABELS[item.quantityUnit] ?? item.quantityUnit
    }`,
    calories: Math.round(Number(item.calories)),
  })),
});

const buildEmptyRecord = (
  dailyTargetCalories: number,
  maintenanceCalories: number
): DailyNutritionRecord => ({
  consumedCalories: 0,
  dailyTargetCalories,
  maintenanceCalories,
  macros: {
    protein: 0,
    carbohydrates: 0,
    fats: 0,
    fiber: 0,
  },
  meals: [],
});

const buildDynamicInsight = (
  record: DailyNutritionRecord,
  targets: MacroTargets
): NutritionInsight => {
  const remainingCalories = Math.max(
    0,
    record.dailyTargetCalories - record.consumedCalories
  );
  const remainingProteinGap = Math.max(
    0,
    Math.round(targets.protein - record.macros.protein)
  );
  const generatedAt = new Date().toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

  if (record.meals.length === 0) {
    return {
      type: "INFO",
      title: "Ready to track today's nutrition",
      message: `You haven't logged any meals yet today. Your daily target is ${record.dailyTargetCalories.toLocaleString(
        "en-IN"
      )} kcal with ${targets.protein}g protein.`,
      recommendation:
        "Head to the Nutrition Workbench to log your first meal and activate live macro tracking.",
      generatedAt,
      remainingProteinGap,
    };
  }

  if (record.consumedCalories > record.dailyTargetCalories * 1.1) {
    const surplus = record.consumedCalories - record.dailyTargetCalories;
    return {
      type: "WARNING",
      title: "Calorie target exceeded",
      message: `You're ${surplus.toLocaleString(
        "en-IN"
      )} kcal above your ${record.dailyTargetCalories.toLocaleString(
        "en-IN"
      )} kcal goal today.`,
      recommendation:
        "Keep remaining snacks light and high-fiber, or balance intake across the rest of the week.",
      generatedAt,
      remainingProteinGap,
    };
  }

  if (remainingProteinGap > 25 && remainingCalories >= 200) {
    return {
      type: "INFO",
      title: "Close your protein gap",
      message: `You've logged ${record.macros.protein}g of your ${targets.protein}g protein target with ${remainingCalories.toLocaleString(
        "en-IN"
      )} kcal remaining.`,
      recommendation: `Prioritize a lean protein source to cover the remaining ${remainingProteinGap}g protein gap.`,
      generatedAt,
      remainingProteinGap,
    };
  }

  return {
    type: "SUCCESS",
    title: "Strong nutrition consistency",
    message: `You're at ${record.consumedCalories.toLocaleString(
      "en-IN"
    )} / ${record.dailyTargetCalories.toLocaleString(
      "en-IN"
    )} kcal with ${record.macros.protein}g protein logged across ${
      record.meals.length
    } ${record.meals.length === 1 ? "meal" : "meals"}.`,
    recommendation:
      remainingCalories > 0
        ? `You have ${remainingCalories.toLocaleString(
            "en-IN"
          )} kcal left to stay right on target.`
        : "You've hit your daily calorie target cleanly.",
    generatedAt,
    remainingProteinGap,
  };
};

export function useDashboard(selectedDate: string) {
  const { user } = useAuth();
  const todayKey = useMemo(() => toLocalDateKey(), []);

  // Fetch at least the last 35 days, or earlier if the user clicks an older calendar month
  const rangeStart = useMemo(() => {
    const thirtyFiveDaysAgo = getPastDateKey(34);
    const selectedMonthStart = getMonthStartKey(selectedDate);
    return selectedMonthStart < thirtyFiveDaysAgo
      ? selectedMonthStart
      : thirtyFiveDaysAgo;
  }, [selectedDate]);

  const mealsQuery = useMealsByDateRange(rangeStart, todayKey);

  // Temporary defaults until the User Profile / Goals backend module is wired
  const macroTargets: MacroTargets = useMemo(
    () => ({
      protein: DEFAULT_NUTRITION_PROFILE.targets.protein,
      carbohydrates: DEFAULT_NUTRITION_PROFILE.targets.carbohydrates,
      fats: DEFAULT_NUTRITION_PROFILE.targets.fats,
      fiber: DEFAULT_NUTRITION_PROFILE.targets.fiber,
    }),
    []
  );

  const dailyTargetCalories = DEFAULT_NUTRITION_PROFILE.targets.calories;
  const maintenanceCalories = dailyTargetCalories + 250;

  // 1. Group backend meals by mealDate -> Record<string, DailyNutritionRecord>
  const records = useMemo<Record<string, DailyNutritionRecord>>(() => {
    const meals = mealsQuery.data ?? [];
    const grouped = new Map<string, MealResponse[]>();

    for (const meal of meals) {
      const list = grouped.get(meal.mealDate) ?? [];
      list.push(meal);
      grouped.set(meal.mealDate, list);
    }

    const map: Record<string, DailyNutritionRecord> = {};

    for (const [dateKey, dayMeals] of grouped.entries()) {
      const sortedMeals = [...dayMeals].sort((a, b) =>
        (a.mealTime ?? "").localeCompare(b.mealTime ?? "")
      );

      const consumedCalories = sortedMeals.reduce(
        (sum, m) => sum + Math.round(Number(m.nutrition?.totalCalories ?? 0)),
        0
      );
      const protein = round1(
        sortedMeals.reduce(
          (sum, m) => sum + Number(m.nutrition?.totalProtein ?? 0),
          0
        )
      );
      const carbohydrates = round1(
        sortedMeals.reduce(
          (sum, m) => sum + Number(m.nutrition?.totalCarbohydrates ?? 0),
          0
        )
      );
      const fats = round1(
        sortedMeals.reduce(
          (sum, m) => sum + Number(m.nutrition?.totalFats ?? 0),
          0
        )
      );
      const fiber = round1(
        sortedMeals.reduce(
          (sum, m) => sum + Number(m.nutrition?.totalFiber ?? 0),
          0
        )
      );

      map[dateKey] = {
        consumedCalories,
        dailyTargetCalories,
        maintenanceCalories,
        macros: { protein, carbohydrates, fats, fiber },
        meals: sortedMeals.map(toDashboardMeal),
      };
    }

    return map;
  }, [mealsQuery.data, dailyTargetCalories, maintenanceCalories]);

  // 2. Selected date's nutrition record (safe zero fallback for empty days)
  const selectedRecord = useMemo<DailyNutritionRecord>(
    () =>
      records[selectedDate] ??
      buildEmptyRecord(dailyTargetCalories, maintenanceCalories),
    [records, selectedDate, dailyTargetCalories, maintenanceCalories]
  );

  // 3. Last 7 days analytics series for WeeklyStatistics
  const weeklyData = useMemo<WeeklyCalorieData[]>(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const dateKey = getPastDateKey(6 - i);
      const dayLabel = parseDateKey(dateKey).toLocaleDateString("en-IN", {
        weekday: "short",
      });
      return {
        date: dateKey,
        day: dayLabel,
        consumedCalories: records[dateKey]?.consumedCalories ?? 0,
        maintenanceCalories,
      };
    });
  }, [records, maintenanceCalories]);

  // 4. Live rule-based insight for Today (no hardcoded mock text)
  const aiInsight = useMemo<NutritionInsight | null>(() => {
    if (selectedDate !== todayKey) return null;
    return buildDynamicInsight(selectedRecord, macroTargets);
  }, [selectedDate, todayKey, selectedRecord, macroTargets]);

  return {
    user,
    todayKey,
    records,
    nutrition: selectedRecord,
    weeklyData,
    macroTargets,
    aiInsight,
    isLoading: mealsQuery.isLoading,
    isError: mealsQuery.isError,
    error: mealsQuery.error,
    refetch: mealsQuery.refetch,
  };
}