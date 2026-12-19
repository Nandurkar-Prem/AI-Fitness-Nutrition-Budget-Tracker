import type { FoodResponse, NutritionUnit } from "../components/types/food.types";
import {
  MEAL_TYPES,
  MEAL_TYPE_LABELS,
  type MealNutritionResponse,
  type MealResponse as BackendMealResponse,
  type MealType,
} from "../components/types/meal.types";
import type {
  DailyNutritionData,
  MealItemResponse as LedgerMealItem,
  MealResponse as LedgerMealSlot,
  UserNutritionProfile,
} from "../components/types/nutrition.types";

const round1 = (val: number) => Math.round(val * 10) / 10;

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getCurrentLocalTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}:00`;
}

export function formatMealTime(timeStr: string | null): string {
  if (!timeStr) return "Not logged";
  const [hStr, mStr] = timeStr.split(":");
  const hours = Number(hStr);
  const minutes = Number(mStr);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return timeStr;
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

// Temporary default until the User Profile / Goals backend module is wired
export const DEFAULT_NUTRITION_PROFILE: UserNutritionProfile = {
  fitnessGoal: "MAINTENANCE",
  dietaryPreference: "VEGETARIAN",
  targets: {
    calories: 2200,
    protein: 140,
    carbohydrates: 240,
    fats: 65,
    fiber: 32,
  },
};

export function calculateScaledNutrition(
  food: FoodResponse,
  quantity: number
) {
  const basis = food.nutritionBasisQuantity > 0 ? food.nutritionBasisQuantity : 100;
  const factor = quantity / basis;

  return {
    calories: Math.round(food.calories * factor),
    protein: round1(food.protein * factor),
    carbohydrates: round1(food.carbohydrates * factor),
    fats: round1(food.fats * factor),
    fiber: round1(food.fiber * factor),
  };
}

export function buildDailyNutrition(
  date: string,
  backendMeals: BackendMealResponse[],
  foods: FoodResponse[],
  profile: UserNutritionProfile = DEFAULT_NUTRITION_PROFILE
): DailyNutritionData {
  const foodMap = new Map<number, FoodResponse>(foods.map((f) => [f.id, f]));

  const slots: LedgerMealSlot[] = MEAL_TYPES.map((mealType, slotIndex) => {
    const matchingMeals = backendMeals.filter((m) => m.mealType === mealType);

    const items: LedgerMealItem[] = matchingMeals.flatMap((meal) =>
      (meal.mealItems ?? []).map((item) => {
        const catalogFood = foodMap.get(item.foodId);
        return {
          id: item.id,
          mealId: meal.id,
          foodId: item.foodId,
          foodName: item.foodName,
          quantity: Number(item.quantity),
          unit: item.quantityUnit as NutritionUnit,
          calories: Math.round(Number(item.calories)),
          protein: round1(Number(item.protein)),
          carbohydrates: round1(Number(item.carbohydrates)),
          fats: round1(Number(item.fats)),
          fiber: round1(Number(item.fiber)),
          dietaryType: catalogFood?.dietaryType,
          category: catalogFood?.category,
        };
      })
    );

    const nutrition: MealNutritionResponse = matchingMeals.reduce(
      (acc, m) => ({
        totalCalories: acc.totalCalories + Math.round(Number(m.nutrition?.totalCalories ?? 0)),
        totalProtein: round1(acc.totalProtein + Number(m.nutrition?.totalProtein ?? 0)),
        totalCarbohydrates: round1(
          acc.totalCarbohydrates + Number(m.nutrition?.totalCarbohydrates ?? 0)
        ),
        totalFats: round1(acc.totalFats + Number(m.nutrition?.totalFats ?? 0)),
        totalFiber: round1(acc.totalFiber + Number(m.nutrition?.totalFiber ?? 0)),
      }),
      {
        totalCalories: 0,
        totalProtein: 0,
        totalCarbohydrates: 0,
        totalFats: 0,
        totalFiber: 0,
      }
    );

    const primaryMeal = matchingMeals[0];

    return {
      id: primaryMeal ? primaryMeal.id : -(slotIndex + 1),
      mealType: mealType as MealType,
      name: MEAL_TYPE_LABELS[mealType],
      loggedTime: primaryMeal ? formatMealTime(primaryMeal.mealTime) : "Not logged",
      items,
      nutrition,
    };
  });

  const totals: MealNutritionResponse = slots.reduce(
    (acc, slot) => ({
      totalCalories: acc.totalCalories + slot.nutrition.totalCalories,
      totalProtein: round1(acc.totalProtein + slot.nutrition.totalProtein),
      totalCarbohydrates: round1(
        acc.totalCarbohydrates + slot.nutrition.totalCarbohydrates
      ),
      totalFats: round1(acc.totalFats + slot.nutrition.totalFats),
      totalFiber: round1(acc.totalFiber + slot.nutrition.totalFiber),
    }),
    {
      totalCalories: 0,
      totalProtein: 0,
      totalCarbohydrates: 0,
      totalFats: 0,
      totalFiber: 0,
    }
  );

  return {
    date,
    profile,
    meals: slots,
    totals,
  };
}