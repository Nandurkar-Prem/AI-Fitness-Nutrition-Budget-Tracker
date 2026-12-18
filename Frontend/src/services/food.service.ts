import axios from 'axios';
import { MOCK_FOODS } from '../components/data/mockFood';
import type { FoodFilterParams, FoodResponse } from '../components/types/food.types';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_API === 'true';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

const simulateLatency = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

function applyClientFilters(foods: FoodResponse[], params?: FoodFilterParams): FoodResponse[] {
  let result = [...foods];

  if (params?.onlyActive !== false) {
    result = result.filter((f) => f.active);
  }

  if (params?.category && params.category !== 'ALL') {
    result = result.filter((f) => f.category === params.category);
  }

  if (params?.dietaryType && params.dietaryType !== 'ALL') {
    result = result.filter((f) => f.dietaryType === params.dietaryType);
  }

  if (params?.search?.trim()) {
    const q = params.search.toLowerCase().trim();
    result = result.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        (f.description?.toLowerCase().includes(q) ?? false) ||
        f.nutrientHighlights.some((h) => h.toLowerCase().includes(q))
    );
  }

  switch (params?.sortBy) {
    case 'protein_desc':
      result.sort((a, b) => b.protein - a.protein);
      break;
    case 'calories_asc':
      result.sort((a, b) => a.calories - b.calories);
      break;
    case 'calories_desc':
      result.sort((a, b) => b.calories - a.calories);
      break;
    case 'fiber_desc':
      result.sort((a, b) => b.fiber - a.fiber);
      break;
    case 'name_asc':
    default:
      result.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }

  return result;
}

export const foodService = {
  async getFoods(params?: FoodFilterParams): Promise<FoodResponse[]> {
    if (USE_MOCK) {
      await simulateLatency();
      return applyClientFilters(MOCK_FOODS, params);
    }

    const { data } = await apiClient.get<FoodResponse[]>('/foods', {
      params: {
        search: params?.search || undefined,
        category: params?.category !== 'ALL' ? params?.category : undefined,
        dietaryType: params?.dietaryType !== 'ALL' ? params?.dietaryType : undefined,
        active: params?.onlyActive ?? true,
        sortBy: params?.sortBy,
      },
    });
    return data;
  },

  async getFoodById(id: number): Promise<FoodResponse> {
    if (USE_MOCK) {
      await simulateLatency(150);
      const found = MOCK_FOODS.find((f) => f.id === id);
      if (!found) throw new Error(`Food with ID ${id} not found`);
      return found;
    }

    const { data } = await apiClient.get<FoodResponse>(`/foods/${id}`);
    return data;
  },
};