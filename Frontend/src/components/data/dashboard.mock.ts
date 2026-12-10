
import type {
  DailyNutritionRecord,
  Meal,
  WeeklyCalorieData,
  NutritionInsight,
} from "../types/dashboard.types";

// --------------------------------------------------
// Date utilities
// --------------------------------------------------

export const getDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const getDateOffset = (daysAgo: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  return getDateKey(date);
};

// --------------------------------------------------
// Dashboard configuration
// --------------------------------------------------

export const DAILY_TARGET_CALORIES = 2000;
export const MAINTENANCE_CALORIES = 2300;

// --------------------------------------------------
// Mock meal generator
// --------------------------------------------------

const createMeals = (
  dayOffset: number,
  breakfastCalories: number,
  lunchCalories: number,
  dinnerCalories: number
): Meal[] => [
  {
    id: dayOffset * 10 + 1,
    name: "Breakfast",
    type: "BREAKFAST",
    time: "08:30 AM",
    totalCalories: breakfastCalories,
    items: [
      {
        id: dayOffset * 100 + 1,
        name: "Oats",
        quantity: "100g",
        calories: breakfastCalories,
      },
    ],
  },
  {
    id: dayOffset * 10 + 2,
    name: "Lunch",
    type: "LUNCH",
    time: "01:30 PM",
    totalCalories: lunchCalories,
    items: [
      {
        id: dayOffset * 100 + 2,
        name: "Rice and dal",
        quantity: "1 serving",
        calories: lunchCalories,
      },
    ],
  },
  {
    id: dayOffset * 10 + 3,
    name: "Dinner",
    type: "DINNER",
    time: "08:00 PM",
    totalCalories: dinnerCalories,
    items: [
      {
        id: dayOffset * 100 + 3,
        name: "Roti and vegetables",
        quantity: "1 serving",
        calories: dinnerCalories,
      },
    ],
  },
];

// --------------------------------------------------
// Daily nutrition records
// --------------------------------------------------

const dailyRecords: {
  daysAgo: number;
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
  meals: Meal[];
}[] = [
  {
    daysAgo: 0,
    calories: 2850,
    protein: 120,
    carbohydrates: 210,
    fats: 55,
    fiber: 28,
    meals: createMeals(0, 450, 650, 750),
  },
  {
    daysAgo: 1,
    calories: 2300,
    protein: 110,
    carbohydrates: 240,
    fats: 65,
    fiber: 25,
    meals: createMeals(1, 500, 700, 900),
  },
  {
    daysAgo: 2,
    calories: 1900,
    protein: 125,
    carbohydrates: 195,
    fats: 60,
    fiber: 30,
    meals: createMeals(2, 400, 700, 800),
  },
  {
    daysAgo: 3,
    calories: 2500,
    protein: 115,
    carbohydrates: 260,
    fats: 75,
    fiber: 26,
    meals: createMeals(3, 500, 800, 1000),
  },
  {
    daysAgo: 4,
    calories: 1750,
    protein: 130,
    carbohydrates: 180,
    fats: 50,
    fiber: 32,
    meals: createMeals(4, 400, 600, 750),
  },
  {
    daysAgo: 5,
    calories: 2600,
    protein: 105,
    carbohydrates: 250,
    fats: 70,
    fiber: 24,
    meals: createMeals(5, 500, 800, 900),
  },
  {
    daysAgo: 6,
    calories: 1950,
    protein: 118,
    carbohydrates: 215,
    fats: 58,
    fiber: 29,
    meals: createMeals(6, 450, 700, 800),
  },
];

// Build a date-indexed record object.
export const mockDailyRecords: Record<
  string,
  DailyNutritionRecord
> = Object.fromEntries(
  dailyRecords.map((record) => [
    getDateOffset(record.daysAgo),
    {
      consumedCalories: record.calories,
      dailyTargetCalories: DAILY_TARGET_CALORIES,
      maintenanceCalories: MAINTENANCE_CALORIES,
      macros: {
        protein: record.protein,
        carbohydrates: record.carbohydrates,
        fats: record.fats,
        fiber: record.fiber,
      },
      meals: record.meals,
    },
  ])
);

// --------------------------------------------------
// Weekly analytics
// --------------------------------------------------

export const weeklyData: WeeklyCalorieData[] = Array.from(
  { length: 7 },
  (_, index) => {
    const daysAgo = 6 - index;
    const date = getDateOffset(daysAgo);
    const record = mockDailyRecords[date];

    return {
      date,
      day: new Date(
        Number(date.slice(0, 4)),
        Number(date.slice(5, 7)) - 1,
        Number(date.slice(8, 10))
      ).toLocaleDateString("en-IN", {
        weekday: "short",
      }),
      consumedCalories: record.consumedCalories,
      maintenanceCalories: record.maintenanceCalories,
    };
  }
);

// --------------------------------------------------
// AI nutrition insight
// --------------------------------------------------

export const nutritionInsight: NutritionInsight = {
  title: "Your protein intake is on track",

  message:
    "You are making good progress toward your daily protein target. Your meals include several useful sources of protein.",

  recommendation:
    "Continue including protein-rich foods in your meals and maintain a balanced diet with vegetables, fruits and whole grains.",

  type: "SUCCESS",

  generatedAt: "Today",
};
