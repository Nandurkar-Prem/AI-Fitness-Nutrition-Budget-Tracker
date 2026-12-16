export type DietaryType = "VEG" | "NON_VEG" | "VEGAN" | "EGGETARIAN";

export type FoodCategory =
  | "GRAINS"
  | "PROTEIN"
  | "DAIRY"
  | "VEGETABLES"
  | "FRUITS"
  | "NUTS_SEEDS"
  | "SUPERFOODS"
  | "BEVERAGES"
  | "OTHER";

export type NutritionUnit = "GRAM" | "ML" | "PIECE" | "SERVING" | "CUP" | "TBSP";

export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

export type FitnessGoal = "FAT_LOSS" | "MUSCLE_GAIN" | "MAINTENANCE" | "RECOMPOSITION";

export interface FoodResponse {
  id: number;
  name: string;
  brand?: string;
  category: FoodCategory;
  dietaryType: DietaryType;
  /** Nutrition values are standardized per baseServingSize (default 100g / 100ml) */
  baseServingSize: number;
  defaultUnit: NutritionUnit;
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
}

export interface FoodRequest {
  name: string;
  brand?: string;
  category: FoodCategory;
  dietaryType: DietaryType;
  baseServingSize: number;
  defaultUnit: NutritionUnit;
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
}

// --------------------------------------------------
// Meal Module DTOs (Meal / MealItem / MealNutrition)
// --------------------------------------------------

export interface MealNutritionResponse {
  totalCalories: number;
  totalProtein: number;
  totalCarbohydrates: number;
  totalFats: number;
  totalFiber: number;
}

export interface MealItemResponse {
  id: number;
  mealId: number;
  foodId: number;
  foodName: string;
  category: FoodCategory;
  dietaryType: DietaryType;
  quantity: number;
  unit: NutritionUnit;
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
}

export interface MealResponse {
  id: number;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  name: string;
  loggedTime: string; // e.g., "08:15 AM"
  items: MealItemResponse[];
  nutrition: MealNutritionResponse;
}

export interface MealRequest {
  date: string;
  mealType: MealType;
  name?: string;
  loggedTime?: string;
}

export interface MealItemRequest {
  foodId: number;
  quantity: number;
  unit: NutritionUnit;
}

export interface UpdateMealItemRequest {
  mealId: number;
  itemId: number;
  quantity: number;
  unit: NutritionUnit;
}

// --------------------------------------------------
// Workbench Aggregates & Profile Context
// --------------------------------------------------

export interface MacroTargets {
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
}

export interface UserNutritionProfile {
  fitnessGoal: FitnessGoal;
  dietaryPreference: DietaryType;
  targets: MacroTargets;
}

export interface DailyNutritionWorkbenchData {
  date: string;
  profile: UserNutritionProfile;
  totals: MealNutritionResponse;
  meals: MealResponse[];
}

export interface MacroImpactPreview {
  addedCalories: number;
  addedProtein: number;
  addedCarbohydrates: number;
  addedFats: number;
  addedFiber: number;
  projectedCalories: number;
  projectedProtein: number;
  projectedProteinPct: number;
}