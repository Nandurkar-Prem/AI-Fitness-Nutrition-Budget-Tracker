import apiClient from "./apiClient"; // adjust path if your existing Axios file is named differently
import {
  INITIAL_MOCK_MEALS,
  MOCK_FOOD_CATALOG,
  MOCK_YESTERDAY_SLOTS,
} from "../components/data/mealsMock";
import type {
  CreateMealTemplateRequest,
  FoodCatalogOption,
  LoggedMealEntry,
  MealTemplateItem,
  MealTemplateResponse,
  MealType,
  UpdateMealTemplateRequest,
  YesterdayMealSlot,
} from "../components/types/meals";
import { scaleFoodToItem, summarizeItems } from "../utils/mealCalculations";

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== "false";
const STORAGE_KEY = "meals_templates_mock_v1";
const LOG_STORAGE_KEY = "meals_today_log_v1";

const wait = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

function readMockMeals(): MealTemplateResponse[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_MEALS));
    return [...INITIAL_MOCK_MEALS];
  }
  try {
    return JSON.parse(raw) as MealTemplateResponse[];
  } catch {
    return [...INITIAL_MOCK_MEALS];
  }
}

function writeMockMeals(meals: MealTemplateResponse[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
}

function readMockLogs(): LoggedMealEntry[] {
  const raw = localStorage.getItem(LOG_STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as LoggedMealEntry[];
  } catch {
    return [];
  }
}

function writeMockLogs(logs: LoggedMealEntry[]): void {
  localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(logs));
}

function buildMockItems(
  inputs: { foodId: number; quantity: number }[]
): MealTemplateItem[] {
  return inputs.map((input, idx) => {
    const food = MOCK_FOOD_CATALOG.find((f) => f.id === input.foodId);
    if (!food) {
      return {
        id: idx + 1,
        foodId: input.foodId,
        foodName: `Food #${input.foodId}`,
        quantity: input.quantity,
        calories: 0,
        protein: 0,
        carbohydrates: 0,
        fats: 0,
        fiber: 0,
        cost: 0,
      };
    }
    return {
      id: idx + 1,
      ...scaleFoodToItem(food, input.quantity),
    };
  });
}

export const mealsService = {
  async getMealTemplates(): Promise<MealTemplateResponse[]> {
    if (USE_MOCK_API) {
      await wait();
      return readMockMeals();
    }
    const { data } = await apiClient.get<MealTemplateResponse[]>("/meals");
    return data;
  },

  async getFoodCatalog(): Promise<FoodCatalogOption[]> {
    if (USE_MOCK_API) {
      await wait(100);
      return MOCK_FOOD_CATALOG;
    }
    const { data } = await apiClient.get<FoodCatalogOption[]>("/foods/catalog");
    return data;
  },

  async getYesterdaySlots(): Promise<YesterdayMealSlot[]> {
    if (USE_MOCK_API) {
      await wait(120);
      return MOCK_YESTERDAY_SLOTS;
    }
    const { data } = await apiClient.get<YesterdayMealSlot[]>(
      "/nutrition/yesterday-slots"
    );
    return data;
  },

  async getTodayLogs(): Promise<LoggedMealEntry[]> {
    if (USE_MOCK_API) {
      await wait(80);
      return readMockLogs();
    }
    const { data } = await apiClient.get<LoggedMealEntry[]>("/nutrition/logs/today");
    return data;
  },

  async createMealTemplate(
    payload: CreateMealTemplateRequest
  ): Promise<MealTemplateResponse> {
    if (USE_MOCK_API) {
      await wait();
      const meals = readMockMeals();
      const items = buildMockItems(payload.items);
      const totals = summarizeItems(items);
      const nextId = meals.reduce((max, m) => Math.max(max, m.id), 0) + 1;

      const created: MealTemplateResponse = {
        id: nextId,
        name: payload.name.trim(),
        mealType: payload.mealType,
        dietaryType: payload.dietaryType,
        imageUrl: payload.imageUrl ?? null,
        items,
        ...totals,
        timesLogged: 0,
        createdAt: new Date().toISOString(),
      };

      writeMockMeals([created, ...meals]);
      return created;
    }
    const { data } = await apiClient.post<MealTemplateResponse>("/meals", payload);
    return data;
  },

  async updateMealTemplate(
    id: number,
    payload: UpdateMealTemplateRequest
  ): Promise<MealTemplateResponse> {
    if (USE_MOCK_API) {
      await wait();
      const meals = readMockMeals();
      const existing = meals.find((m) => m.id === id);
      if (!existing) throw new Error("Meal template not found.");

      const items = buildMockItems(payload.items);
      const totals = summarizeItems(items);

      const updated: MealTemplateResponse = {
        ...existing,
        name: payload.name.trim(),
        mealType: payload.mealType,
        dietaryType: payload.dietaryType,
        imageUrl: payload.imageUrl ?? null,
        items,
        ...totals,
      };

      writeMockMeals(meals.map((m) => (m.id === id ? updated : m)));
      return updated;
    }
    const { data } = await apiClient.put<MealTemplateResponse>(
      `/meals/${id}`,
      payload
    );
    return data;
  },

  async deleteMealTemplate(id: number): Promise<void> {
    if (USE_MOCK_API) {
      await wait();
      const meals = readMockMeals().filter((m) => m.id !== id);
      writeMockMeals(meals);
      return;
    }
    await apiClient.delete(`/meals/${id}`);
  },

  async logMealTemplateToToday(
    meal: MealTemplateResponse
  ): Promise<LoggedMealEntry> {
    if (USE_MOCK_API) {
      await wait();
      const meals = readMockMeals().map((m) =>
        m.id === meal.id ? { ...m, timesLogged: m.timesLogged + 1 } : m
      );
      writeMockMeals(meals);

      const entry: LoggedMealEntry = {
        logId: `log-${Date.now()}`,
        source: "TEMPLATE",
        templateId: meal.id,
        name: meal.name,
        mealType: meal.mealType,
        loggedAt: new Date().toISOString(),
        items: meal.items,
        totalCalories: meal.totalCalories,
        totalProtein: meal.totalProtein,
        totalCost: meal.totalCost,
      };
      writeMockLogs([entry, ...readMockLogs()]);
      return entry;
    }
    const { data } = await apiClient.post<LoggedMealEntry>(
      `/meals/${meal.id}/log-today`
    );
    return data;
  },

  async quickCopyYesterdaySlot(
    slot: YesterdayMealSlot,
    targetMealType?: MealType
  ): Promise<LoggedMealEntry> {
    const mealType = targetMealType ?? slot.mealType;
    if (USE_MOCK_API) {
      await wait();
      const entry: LoggedMealEntry = {
        logId: `copy-${Date.now()}`,
        source: "QUICK_COPY",
        name: `${slot.label} (Copied)`,
        mealType,
        loggedAt: new Date().toISOString(),
        items: slot.items,
        totalCalories: slot.totalCalories,
        totalProtein: slot.totalProtein,
        totalCost: slot.totalCost,
      };
      writeMockLogs([entry, ...readMockLogs()]);
      return entry;
    }
    const { data } = await apiClient.post<LoggedMealEntry>(
      "/nutrition/quick-copy/yesterday",
      { sourceMealType: slot.mealType, targetMealType: mealType }
    );
    return data;
  },
};