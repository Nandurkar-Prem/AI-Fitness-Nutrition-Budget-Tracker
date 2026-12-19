import type { NutritionUnit } from './food.types';

export const MEAL_TYPES = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'] as const;
export type MealType = (typeof MEAL_TYPES)[number];

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  BREAKFAST: 'Breakfast',
  LUNCH: 'Lunch',
  DINNER: 'Dinner',
  SNACK: 'Snack',
};

export interface MealItemRequest {
  foodId: number;
  quantity: number;
  quantityUnit: NutritionUnit;
}

export interface MealRequest {
  mealType: MealType;
  mealDate: string; // YYYY-MM-DD
  mealTime?: string | null; // HH:mm or HH:mm:ss
  notes?: string;
  mealItems: MealItemRequest[];
}

export interface MealItemResponse {
  id: number;
  foodId: number;
  foodName: string;
  quantity: number;
  quantityUnit: NutritionUnit;
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
}

export interface MealNutritionResponse {
  totalCalories: number;
  totalProtein: number;
  totalCarbohydrates: number;
  totalFats: number;
  totalFiber: number;
}

export interface MealResponse {
  id: number;
  mealType: MealType;
  mealDate: string; // YYYY-MM-DD
  mealTime: string | null; // HH:mm:ss
  notes: string | null;
  mealItems: MealItemResponse[];
  nutrition: MealNutritionResponse;
  createdAt: string;
  updatedAt: string;
}