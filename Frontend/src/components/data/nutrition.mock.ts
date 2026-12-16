import type {
  FoodResponse,
  MealItemResponse,
  MealNutritionResponse,
  MealResponse,
  NutritionUnit,
  UserNutritionProfile,
} from "../types/nutrition.types";

// --------------------------------------------------
// Default User Nutrition Profile (mirrors Profile + Goal)
// --------------------------------------------------

export const DEFAULT_USER_NUTRITION_PROFILE: UserNutritionProfile = {
  fitnessGoal: "FAT_LOSS",
  dietaryPreference: "VEG",
  targets: {
    calories: 2000,
    protein: 120,
    carbohydrates: 220,
    fats: 65,
    fiber: 30,
  },
};

// --------------------------------------------------
// Unit Conversion & Nutrition Calculation Helpers
// --------------------------------------------------

const UNIT_GRAM_EQUIVALENT: Record<NutritionUnit, number> = {
  GRAM: 1,
  ML: 1,
  TBSP: 15,
  CUP: 180,
  PIECE: 100,
  SERVING: 100,
};

const round1 = (value: number): number => Math.round(value * 10) / 10;

export const calculateItemNutrition = (
  food: FoodResponse,
  quantity: number,
  unit: NutritionUnit
) => {
  const safeQty = Math.max(0, quantity);
  const equivalentGrams = safeQty * (UNIT_GRAM_EQUIVALENT[unit] ?? 1);
  const multiplier =
    food.baseServingSize > 0 ? equivalentGrams / food.baseServingSize : 0;

  return {
    calories: Math.round(food.calories * multiplier),
    protein: round1(food.protein * multiplier),
    carbohydrates: round1(food.carbohydrates * multiplier),
    fats: round1(food.fats * multiplier),
    fiber: round1(food.fiber * multiplier),
  };
};

export const sumMealNutrition = (
  items: MealItemResponse[]
): MealNutritionResponse => {
  const totals = items.reduce(
    (acc, item) => ({
      totalCalories: acc.totalCalories + item.calories,
      totalProtein: acc.totalProtein + item.protein,
      totalCarbohydrates: acc.totalCarbohydrates + item.carbohydrates,
      totalFats: acc.totalFats + item.fats,
      totalFiber: acc.totalFiber + item.fiber,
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
    totalCalories: Math.round(totals.totalCalories),
    totalProtein: round1(totals.totalProtein),
    totalCarbohydrates: round1(totals.totalCarbohydrates),
    totalFats: round1(totals.totalFats),
    totalFiber: round1(totals.totalFiber),
  };
};

// --------------------------------------------------
// Seeded Food Database (per 100g / 100ml baseServingSize)
// --------------------------------------------------

export const mockFoodDatabase: FoodResponse[] = [
  {
    id: 101,
    name: "Rolled Oats",
    brand: "Quaker",
    category: "GRAINS",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 380,
    protein: 13.5,
    carbohydrates: 66.5,
    fats: 6.5,
    fiber: 10,
  },
  {
    id: 102,
    name: "Low-Fat Greek Yogurt",
    brand: "Epigamia",
    category: "DAIRY",
    dietaryType: "VEG",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 78,
    protein: 10,
    carbohydrates: 4,
    fats: 2,
    fiber: 0,
  },
  {
    id: 103,
    name: "Chia Seeds",
    category: "SUPERFOODS",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 486,
    protein: 17,
    carbohydrates: 42,
    fats: 31,
    fiber: 34,
  },
  {
    id: 104,
    name: "Low-Fat Paneer",
    brand: "Amul",
    category: "PROTEIN",
    dietaryType: "VEG",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 190,
    protein: 18,
    carbohydrates: 3.5,
    fats: 11.5,
    fiber: 0,
  },
  {
    id: 105,
    name: "Cooked Quinoa",
    category: "GRAINS",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 120,
    protein: 4.4,
    carbohydrates: 21.3,
    fats: 1.9,
    fiber: 2.8,
  },
  {
    id: 106,
    name: "Sauteed Spinach",
    category: "VEGETABLES",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 48,
    protein: 3,
    carbohydrates: 4,
    fats: 2,
    fiber: 2.6,
  },
  {
    id: 107,
    name: "Pan-Seared Tofu",
    category: "PROTEIN",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 120,
    protein: 12,
    carbohydrates: 2.5,
    fats: 6.5,
    fiber: 1,
  },
  {
    id: 108,
    name: "Steamed Brown Rice",
    category: "GRAINS",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 123,
    protein: 2.7,
    carbohydrates: 25.6,
    fats: 1,
    fiber: 1.8,
  },
  {
    id: 109,
    name: "Stir-Fry Mixed Vegetables",
    category: "VEGETABLES",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 65,
    protein: 2.5,
    carbohydrates: 11,
    fats: 1.5,
    fiber: 3.2,
  },
  {
    id: 110,
    name: "Fresh Apple",
    category: "FRUITS",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 52,
    protein: 0.3,
    carbohydrates: 13.8,
    fats: 0.2,
    fiber: 2.4,
  },
  {
    id: 111,
    name: "Roasted Almonds",
    category: "NUTS_SEEDS",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 579,
    protein: 21.2,
    carbohydrates: 21.6,
    fats: 49.9,
    fiber: 12.5,
  },
  {
    id: 112,
    name: "Cooked Moong Dal",
    category: "PROTEIN",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 105,
    protein: 7,
    carbohydrates: 19,
    fats: 0.4,
    fiber: 7.6,
  },
  {
    id: 113,
    name: "Whole Wheat Roti",
    category: "GRAINS",
    dietaryType: "VEGAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 297,
    protein: 9.8,
    carbohydrates: 58,
    fats: 2.2,
    fiber: 8.5,
  },
  {
    id: 114,
    name: "Whey Protein Isolate",
    brand: "Optimum Nutrition",
    category: "PROTEIN",
    dietaryType: "VEG",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 375,
    protein: 80,
    carbohydrates: 6,
    fats: 2.5,
    fiber: 0,
  },
  {
    id: 115,
    name: "Boiled Egg Whites",
    category: "PROTEIN",
    dietaryType: "EGGETARIAN",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 52,
    protein: 11,
    carbohydrates: 0.7,
    fats: 0.2,
    fiber: 0,
  },
  {
    id: 116,
    name: "Grilled Chicken Breast",
    category: "PROTEIN",
    dietaryType: "NON_VEG",
    baseServingSize: 100,
    defaultUnit: "GRAM",
    calories: 165,
    protein: 31,
    carbohydrates: 0,
    fats: 3.6,
    fiber: 0,
  },
];

// --------------------------------------------------
// Seeded Daily Meals Builder
// --------------------------------------------------

const buildMealItem = (
  id: number,
  mealId: number,
  foodId: number,
  quantity: number,
  unit: NutritionUnit = "GRAM"
): MealItemResponse => {
  const food = mockFoodDatabase.find((f) => f.id === foodId)!;
  const macros = calculateItemNutrition(food, quantity, unit);

  return {
    id,
    mealId,
    foodId: food.id,
    foodName: food.name,
    category: food.category,
    dietaryType: food.dietaryType,
    quantity,
    unit,
    ...macros,
  };
};

export const createEmptyMealsForDate = (
  date: string,
  baseId = 1000
): MealResponse[] => [
  {
    id: baseId + 1,
    date,
    mealType: "BREAKFAST",
    name: "Breakfast",
    loggedTime: "08:15 AM",
    items: [],
    nutrition: sumMealNutrition([]),
  },
  {
    id: baseId + 2,
    date,
    mealType: "LUNCH",
    name: "Lunch",
    loggedTime: "01:15 PM",
    items: [],
    nutrition: sumMealNutrition([]),
  },
  {
    id: baseId + 3,
    date,
    mealType: "DINNER",
    name: "Dinner",
    loggedTime: "07:45 PM",
    items: [],
    nutrition: sumMealNutrition([]),
  },
  {
    id: baseId + 4,
    date,
    mealType: "SNACK",
    name: "Snacks",
    loggedTime: "04:30 PM",
    items: [],
    nutrition: sumMealNutrition([]),
  },
];

export const createSeededMealsForDate = (
  date: string,
  baseId = 1
): MealResponse[] => {
  const breakfastItems: MealItemResponse[] = [
    buildMealItem(baseId * 100 + 1, baseId * 10 + 1, 101, 60, "GRAM"), // Rolled Oats
    buildMealItem(baseId * 100 + 2, baseId * 10 + 1, 102, 150, "GRAM"), // Greek Yogurt
    buildMealItem(baseId * 100 + 3, baseId * 10 + 1, 103, 15, "GRAM"), // Chia Seeds
  ];

  const lunchItems: MealItemResponse[] = [
    buildMealItem(baseId * 100 + 4, baseId * 10 + 2, 104, 150, "GRAM"), // Low-Fat Paneer
    buildMealItem(baseId * 100 + 5, baseId * 10 + 2, 105, 120, "GRAM"), // Cooked Quinoa
    buildMealItem(baseId * 100 + 6, baseId * 10 + 2, 106, 100, "GRAM"), // Sauteed Spinach
  ];

  const dinnerItems: MealItemResponse[] = [
    buildMealItem(baseId * 100 + 7, baseId * 10 + 3, 107, 120, "GRAM"), // Pan-Seared Tofu
    buildMealItem(baseId * 100 + 8, baseId * 10 + 3, 108, 150, "GRAM"), // Brown Rice
    buildMealItem(baseId * 100 + 9, baseId * 10 + 3, 109, 100, "GRAM"), // Stir-Fry Veggies
  ];

  const snackItems: MealItemResponse[] = [
    buildMealItem(baseId * 100 + 10, baseId * 10 + 4, 110, 150, "GRAM"), // Fresh Apple
    buildMealItem(baseId * 100 + 11, baseId * 10 + 4, 111, 15, "GRAM"), // Roasted Almonds
  ];

  return [
    {
      id: baseId * 10 + 1,
      date,
      mealType: "BREAKFAST",
      name: "Breakfast",
      loggedTime: "08:15 AM",
      items: breakfastItems,
      nutrition: sumMealNutrition(breakfastItems),
    },
    {
      id: baseId * 10 + 2,
      date,
      mealType: "LUNCH",
      name: "Lunch",
      loggedTime: "01:15 PM",
      items: lunchItems,
      nutrition: sumMealNutrition(lunchItems),
    },
    {
      id: baseId * 10 + 3,
      date,
      mealType: "DINNER",
      name: "Dinner",
      loggedTime: "07:45 PM",
      items: dinnerItems,
      nutrition: sumMealNutrition(dinnerItems),
    },
    {
      id: baseId * 10 + 4,
      date,
      mealType: "SNACK",
      name: "Snacks",
      loggedTime: "04:30 PM",
      items: snackItems,
      nutrition: sumMealNutrition(snackItems),
    },
  ];
};