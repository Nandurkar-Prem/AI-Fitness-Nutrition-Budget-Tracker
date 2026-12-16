export type MealType =
  | "BREAKFAST"
  | "LUNCH"
  | "DINNER"
  | "SNACK";

export type InsightType =
  | "SUCCESS"
  | "WARNING"
  | "INFO";

export type NavItemId =
  | "dashboard"
  | "nutrition"
  | "food-library"
  | "meals"
  | "workouts"
  | "budget"
  | "ai-assistant"
  | "goals"
  | "settings";

export type DayStatus = "on-target" | "deficit" | "surplus" | "empty";

// Meal information
export interface MealItem {
  id: number;
  name: string;
  quantity: string;
  calories: number;
}

export interface Meal {
  id: number;
  name: string;
  type: MealType;
  time: string;
  totalCalories: number;
  items: MealItem[];
  // Optional visual & macro fields for the upgraded UI
  image?: string;
  protein?: number;
  carbs?: number;
  fats?: number;
}

// Macronutrient information
export interface Macronutrients {
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
}

export interface MacroTargets {
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
}

// Daily nutrition record
export interface DailyNutritionRecord {
  consumedCalories: number;
  dailyTargetCalories: number;
  maintenanceCalories: number;
  macros: Macronutrients;
  meals: Meal[];
}

// Weekly analytics
export interface WeeklyCalorieData {
  date: string;
  day: string;
  consumedCalories: number;
  maintenanceCalories: number;
}

// Actionable meal suggestion inside AI Insight
export interface SuggestedMeal {
  name: string;
  label: string;
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
}

// AI nutrition insight
export interface NutritionInsight {
  title: string;
  message: string;
  recommendation: string;
  type: InsightType;
  generatedAt?: string;
  suggestedMeal?: SuggestedMeal;
  remainingProteinGap?: number;
}

// Complete dashboard response
export interface DashboardData {
  selectedDate: string;
  dailyNutrition: DailyNutritionRecord;
  weeklyAnalytics: WeeklyCalorieData[];
  aiInsight: NutritionInsight | null;
}

// Historical calendar lookup map (date -> record & status)
export interface HistoryDayEntry {
  date: string;
  record: DailyNutritionRecord;
  status: DayStatus;
}