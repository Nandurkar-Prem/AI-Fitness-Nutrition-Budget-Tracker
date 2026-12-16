import apiClient from "./apiClient";
import {
  DEFAULT_USER_NUTRITION_PROFILE,
  calculateItemNutrition,
  createEmptyMealsForDate,
  createSeededMealsForDate,
  mockFoodDatabase,
  sumMealNutrition,
} from "../components/data/nutrition.mock";
import type {
  DailyNutritionWorkbenchData,
  DietaryType,
  FoodCategory,
  FoodResponse,
  MealItemRequest,
  MealItemResponse,
  MealResponse,
  MealType,
  UpdateMealItemRequest,
} from "../components/types/nutrition.types";

/**
 * Flip to `false` (or set VITE_USE_MOCK_API=false in .env)
 * once your Spring Boot FoodController & MealController are running.
 */
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== "false";

// --------------------------------------------------
// In-Memory Mock Store (for instant local CRUD)
// --------------------------------------------------

export const toLocalDateKey = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const todayKey = toLocalDateKey();
const mockMealsByDate = new Map<string, MealResponse[]>([
  [todayKey, createSeededMealsForDate(todayKey, 1)],
]);

let nextItemId = 5000;
let nextMealBaseId = 200;

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

const getOrInitMealsForDate = (date: string): MealResponse[] => {
  const existing = mockMealsByDate.get(date);
  if (existing) return existing;

  nextMealBaseId += 10;
  const freshMeals = createEmptyMealsForDate(date, nextMealBaseId);
  mockMealsByDate.set(date, freshMeals);
  return freshMeals;
};

const aggregateDayNutrition = (meals: MealResponse[]) => {
  const allItems = meals.flatMap((meal) => meal.items);
  return sumMealNutrition(allItems);
};

// --------------------------------------------------
// Food Catalog Service (mirrors FoodController)
// --------------------------------------------------

export interface FoodFilterParams {
  search?: string;
  dietaryType?: DietaryType | "ALL";
  category?: FoodCategory | "ALL";
}

export const getFoods = async (
  params: FoodFilterParams = {}
): Promise<FoodResponse[]> => {
  if (USE_MOCK_API) {
    await delay(80);
    const query = params.search?.trim().toLowerCase() ?? "";

    return mockFoodDatabase.filter((food) => {
      const matchesQuery =
        !query ||
        food.name.toLowerCase().includes(query) ||
        (food.brand?.toLowerCase().includes(query) ?? false);

      const matchesDiet =
        !params.dietaryType ||
        params.dietaryType === "ALL" ||
        food.dietaryType === params.dietaryType ||
        // VEG filter includes VEGAN foods naturally
        (params.dietaryType === "VEG" && food.dietaryType === "VEGAN");

      const matchesCategory =
        !params.category ||
        params.category === "ALL" ||
        food.category === params.category;

      return matchesQuery && matchesDiet && matchesCategory;
    });
  }

  const { data } = await apiClient.get<FoodResponse[]>("/foods", {
    params: {
      search: params.search || undefined,
      dietaryType:
        params.dietaryType && params.dietaryType !== "ALL"
          ? params.dietaryType
          : undefined,
      category:
        params.category && params.category !== "ALL"
          ? params.category
          : undefined,
    },
  });
  return data;
};

// --------------------------------------------------
// Daily Nutrition Workbench Service (mirrors MealController)
// --------------------------------------------------

export const getDailyNutritionWorkbench = async (
  date: string
): Promise<DailyNutritionWorkbenchData> => {
  if (USE_MOCK_API) {
    await delay(100);
    const meals = getOrInitMealsForDate(date).map((meal) => ({
      ...meal,
      items: [...meal.items],
    }));

    return {
      date,
      profile: DEFAULT_USER_NUTRITION_PROFILE,
      totals: aggregateDayNutrition(meals),
      meals,
    };
  }

  const [mealsRes, profileRes] = await Promise.all([
    apiClient.get<MealResponse[]>("/meals", { params: { date } }),
    apiClient.get("/profile").catch(() => null),
  ]);

  const meals = mealsRes.data;
  return {
    date,
    profile: profileRes?.data ?? DEFAULT_USER_NUTRITION_PROFILE,
    totals: aggregateDayNutrition(meals),
    meals,
  };
};

export const addMealItem = async (
  date: string,
  mealType: MealType,
  payload: MealItemRequest
): Promise<MealResponse> => {
  if (USE_MOCK_API) {
    await delay(100);
    const food = mockFoodDatabase.find((f) => f.id === payload.foodId);
    if (!food) {
      throw new Error("Selected food item was not found.");
    }

    const meals = getOrInitMealsForDate(date);
    const mealIndex = meals.findIndex((m) => m.mealType === mealType);
    if (mealIndex === -1) {
      throw new Error(`Meal slot ${mealType} not found for ${date}.`);
    }

    const targetMeal = meals[mealIndex];
    const macros = calculateItemNutrition(food, payload.quantity, payload.unit);

    const newItem: MealItemResponse = {
      id: ++nextItemId,
      mealId: targetMeal.id,
      foodId: food.id,
      foodName: food.name,
      category: food.category,
      dietaryType: food.dietaryType,
      quantity: payload.quantity,
      unit: payload.unit,
      ...macros,
    };

    const updatedItems = [...targetMeal.items, newItem];
    const updatedMeal: MealResponse = {
      ...targetMeal,
      items: updatedItems,
      nutrition: sumMealNutrition(updatedItems),
    };

    const nextMeals = [...meals];
    nextMeals[mealIndex] = updatedMeal;
    mockMealsByDate.set(date, nextMeals);

    return updatedMeal;
  }

  const { data } = await apiClient.post<MealResponse>(
    `/meals/items`,
    payload,
    { params: { date, mealType } }
  );
  return data;
};

export const updateMealItem = async (
  date: string,
  payload: UpdateMealItemRequest
): Promise<MealResponse> => {
  if (USE_MOCK_API) {
    await delay(80);
    const meals = getOrInitMealsForDate(date);
    const mealIndex = meals.findIndex((m) => m.id === payload.mealId);
    if (mealIndex === -1) {
      throw new Error("Meal not found.");
    }

    const targetMeal = meals[mealIndex];
    const updatedItems = targetMeal.items.map((item) => {
      if (item.id !== payload.itemId) return item;

      const food = mockFoodDatabase.find((f) => f.id === item.foodId);
      if (!food) return item;

      const macros = calculateItemNutrition(
        food,
        payload.quantity,
        payload.unit
      );

      return {
        ...item,
        quantity: payload.quantity,
        unit: payload.unit,
        ...macros,
      };
    });

    const updatedMeal: MealResponse = {
      ...targetMeal,
      items: updatedItems,
      nutrition: sumMealNutrition(updatedItems),
    };

    const nextMeals = [...meals];
    nextMeals[mealIndex] = updatedMeal;
    mockMealsByDate.set(date, nextMeals);

    return updatedMeal;
  }

  const { data } = await apiClient.put<MealResponse>(
    `/meals/${payload.mealId}/items/${payload.itemId}`,
    { quantity: payload.quantity, unit: payload.unit }
  );
  return data;
};

export const deleteMealItem = async (
  date: string,
  mealId: number,
  itemId: number
): Promise<void> => {
  if (USE_MOCK_API) {
    await delay(80);
    const meals = getOrInitMealsForDate(date);
    const mealIndex = meals.findIndex((m) => m.id === mealId);
    if (mealIndex === -1) return;

    const targetMeal = meals[mealIndex];
    const updatedItems = targetMeal.items.filter((item) => item.id !== itemId);

    const updatedMeal: MealResponse = {
      ...targetMeal,
      items: updatedItems,
      nutrition: sumMealNutrition(updatedItems),
    };

    const nextMeals = [...meals];
    nextMeals[mealIndex] = updatedMeal;
    mockMealsByDate.set(date, nextMeals);
    return;
  }

  await apiClient.delete(`/meals/${mealId}/items/${itemId}`);
};