import type {
  DietaryType,
  FoodCategory,
  FoodResponse,
  NutritionUnit,
} from "./food.types";
import type { MealNutritionResponse, MealType } from "./meal.types";

export type {
  DietaryType,
  FoodCategory,
  FoodResponse,
  NutritionUnit,
  MealNutritionResponse,
  MealType,
};

export type FitnessGoal =
  | "FAT_LOSS"
  | "MUSCLE_GAIN"
  | "MAINTENANCE"
  | "RECOMPOSITION";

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

export interface MealItemResponse {
  id: number;
  mealId: number;
  foodId: number;
  foodName: string;
  quantity: number;
  unit: NutritionUnit;
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
  dietaryType?: DietaryType;
  category?: FoodCategory;
}

export interface MealResponse {
  id: number;
  mealType: MealType;
  name: string;
  loggedTime: string;
  items: MealItemResponse[];
  nutrition: MealNutritionResponse;
}

export interface DailyNutritionData {
  date: string;
  profile: UserNutritionProfile;
  meals: MealResponse[];
  totals: MealNutritionResponse;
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