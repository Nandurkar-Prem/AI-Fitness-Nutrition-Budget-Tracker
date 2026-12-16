import type {
  DailyNutritionRecord,
  MacroTargets,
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

export const DEFAULT_MACRO_TARGETS: MacroTargets = {
  protein: 120,
  carbohydrates: 220,
  fats: 65,
  fiber: 30,
};

// --------------------------------------------------
// Mock meal generator
// --------------------------------------------------

const createMeals = (
  dayOffset: number,
  breakfastCalories: number,
  lunchCalories: number,
  dinnerCalories: number,
  snackCalories = 160
): Meal[] => [
  {
    id: dayOffset * 10 + 1,
    name: "Breakfast",
    type: "BREAKFAST",
    time: "08:15 AM",
    totalCalories: breakfastCalories,
    protein: 28,
    carbs: 48,
    fats: 11,
    image:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=160&q=80",
    items: [
      {
        id: dayOffset * 100 + 1,
        name: "Greek Yogurt Parfait, Rolled Oats & Chia Seeds",
        quantity: "1 bowl",
        calories: breakfastCalories,
      },
    ],
  },
  {
    id: dayOffset * 10 + 2,
    name: "Lunch",
    type: "LUNCH",
    time: "01:15 PM",
    totalCalories: lunchCalories,
    protein: 42,
    carbs: 52,
    fats: 17,
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=160&q=80",
    items: [
      {
        id: dayOffset * 100 + 2,
        name: "Herb-Grilled Paneer & Quinoa Bowl with Spinach",
        quantity: "1 serving",
        calories: lunchCalories,
      },
    ],
  },
  {
    id: dayOffset * 10 + 3,
    name: "Dinner",
    type: "DINNER",
    time: "07:45 PM",
    totalCalories: dinnerCalories,
    protein: 11,
    carbs: 46,
    fats: 12,
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=160&q=80",
    items: [
      {
        id: dayOffset * 100 + 3,
        name: "Pan-Seared Tofu & Veggie Stir-Fry with Brown Rice",
        quantity: "1 serving",
        calories: dinnerCalories,
      },
    ],
  },
  {
    id: dayOffset * 10 + 4,
    name: "Snacks",
    type: "SNACK",
    time: "04:30 PM",
    totalCalories: snackCalories,
    protein: 4,
    carbs: 14,
    fats: 5,
    image:
      "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?auto=format&fit=crop&w=160&q=80",
    items: [
      {
        id: dayOffset * 100 + 4,
        name: "Apple Slices & Roasted Almonds (15g)",
        quantity: "1 serving",
        calories: snackCalories,
      },
    ],
  },
];

// --------------------------------------------------
// Recent 7 days (Today = daysAgo: 0, exact 1,500 / 2,000 kcal)
// --------------------------------------------------

const recentRecords: {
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
    calories: 1500,
    protein: 85,
    carbohydrates: 160,
    fats: 45,
    fiber: 22,
    meals: createMeals(0, 420, 540, 380, 160),
  },
  {
    daysAgo: 1,
    calories: 1985,
    protein: 121,
    carbohydrates: 215,
    fats: 63,
    fiber: 29,
    meals: createMeals(1, 480, 685, 620, 200),
  },
  {
    daysAgo: 2,
    calories: 2225,
    protein: 124,
    carbohydrates: 252,
    fats: 74,
    fiber: 25,
    meals: createMeals(2, 520, 745, 760, 200),
  },
  {
    daysAgo: 3,
    calories: 1790,
    protein: 112,
    carbohydrates: 188,
    fats: 56,
    fiber: 26,
    meals: createMeals(3, 430, 620, 580, 160),
  },
  {
    daysAgo: 4,
    calories: 2180,
    protein: 126,
    carbohydrates: 245,
    fats: 71,
    fiber: 27,
    meals: createMeals(4, 500, 730, 750, 200),
  },
  {
    daysAgo: 5,
    calories: 1965,
    protein: 122,
    carbohydrates: 210,
    fats: 62,
    fiber: 30,
    meals: createMeals(5, 475, 670, 640, 180),
  },
  {
    daysAgo: 6,
    calories: 1850,
    protein: 118,
    carbohydrates: 195,
    fats: 58,
    fiber: 28,
    meals: createMeals(6, 450, 640, 600, 160),
  },
];

// Deterministic pseudo-random helper for past 2 months calendar history
const seededValue = (seed: number): number => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

// Build date-indexed records covering Today + last 65 days
const buildMockDailyRecords = (): Record<string, DailyNutritionRecord> => {
  const records: Record<string, DailyNutritionRecord> = {};

  // Populate recent 7 days
  for (const r of recentRecords) {
    records[getDateOffset(r.daysAgo)] = {
      consumedCalories: r.calories,
      dailyTargetCalories: DAILY_TARGET_CALORIES,
      maintenanceCalories: MAINTENANCE_CALORIES,
      macros: {
        protein: r.protein,
        carbohydrates: r.carbohydrates,
        fats: r.fats,
        fiber: r.fiber,
      },
      meals: r.meals,
    };
  }

  // Populate historical days (daysAgo: 7..65) for the 2-month calendar
  for (let daysAgo = 7; daysAgo <= 65; daysAgo++) {
    // Leave a few unlogged rest days for realistic calendar texture
    if (daysAgo === 19 || daysAgo === 41 || daysAgo === 54) continue;

    const r1 = seededValue(daysAgo * 13 + 7);
    const r2 = seededValue(daysAgo * 29 + 3);
    const calories = Math.round(1680 + r1 * 620); // 1,680 – 2,300 kcal

    const bCal = Math.round(calories * 0.25);
    const lCal = Math.round(calories * 0.35);
    const sCal = Math.round(calories * 0.1);
    const dCal = calories - bCal - lCal - sCal;

    records[getDateOffset(daysAgo)] = {
      consumedCalories: calories,
      dailyTargetCalories: DAILY_TARGET_CALORIES,
      maintenanceCalories: MAINTENANCE_CALORIES,
      macros: {
        protein: Math.round((calories * 0.24) / 4),
        carbohydrates: Math.round((calories * 0.45) / 4),
        fats: Math.round((calories * 0.31) / 9),
        fiber: Math.round(21 + r2 * 11),
      },
      meals: createMeals(daysAgo, bCal, lCal, dCal, sCal),
    };
  }

  return records;
};

export const mockDailyRecords: Record<string, DailyNutritionRecord> =
  buildMockDailyRecords();

// --------------------------------------------------
// Weekly analytics (Last 7 days chronological)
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
      maintenanceCalories: DAILY_TARGET_CALORIES,
    };
  }
);

// --------------------------------------------------
// AI nutrition insight
// --------------------------------------------------

export const nutritionInsight: NutritionInsight = {
  title: "Real-time Macro Analysis",
  message:
    "You're 500 kcal below your daily target. Consider a protein-rich evening meal to close your macro gap cleanly.",
  recommendation:
    "Adding ~35g of lean protein before 9 PM keeps you on pace for recovery without exceeding your budget.",
  type: "SUCCESS",
  generatedAt: "Real-time Macro Analysis",
  remainingProteinGap: 35,
  suggestedMeal: {
    label: "Recommended Evening Option",
    name: "Grilled Paneer & Edamame Bowl",
    calories: 460,
    protein: 36,
    carbs: 28,
    fiber: 6,
  },
};