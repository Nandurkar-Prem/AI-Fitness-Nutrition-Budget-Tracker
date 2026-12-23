
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { foodApi } from '../services/foodApi';
import {
  CATEGORY_LABELS,
  type FoodFilterParams,
  type FoodRequest,
  type FoodResponse,
} from '../components/types/food.types';

export const foodKeys = {
  all: ['foods'] as const,
  lists: () => [...foodKeys.all, 'list'] as const,
  details: () => [...foodKeys.all, 'detail'] as const,
  detail: (id: number) => [...foodKeys.details(), id] as const,
};

function applyFoodFilters(
  foods: FoodResponse[],
  filters?: FoodFilterParams
): FoodResponse[] {
  if (!filters) return foods;

  const query = filters.search?.trim().toLowerCase() ?? '';

  const filtered = foods.filter((food) => {
    if (filters.onlyActive && food.active === false) return false;

    if (
      filters.category &&
      filters.category !== 'ALL' &&
      food.category !== filters.category
    ) {
      return false;
    }

    if (
      filters.dietaryType &&
      filters.dietaryType !== 'ALL' &&
      food.dietaryType !== filters.dietaryType
    ) {
      return false;
    }

    if (query) {
      const haystack = [
        food.name,
        food.description ?? '',
        CATEGORY_LABELS[food.category] ?? food.category,
        ...(food.nutrientHighlights ?? []),
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  const sorted = [...filtered];

  switch (filters.sortBy) {
    case 'protein_desc':
      sorted.sort((a, b) => (b.protein ?? 0) - (a.protein ?? 0));
      break;
    case 'calories_asc':
      sorted.sort((a, b) => (a.calories ?? 0) - (b.calories ?? 0));
      break;
    case 'calories_desc':
      sorted.sort((a, b) => (b.calories ?? 0) - (a.calories ?? 0));
      break;
    case 'fiber_desc':
      sorted.sort((a, b) => (b.fiber ?? 0) - (a.fiber ?? 0));
      break;
    case 'name_asc':
    default:
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }

  return sorted;
}

export function useFoods(filters?: FoodFilterParams) {
  return useQuery({
    queryKey: foodKeys.lists(),
    queryFn: foodApi.getAll,
    staleTime: 60_000,
    select: (data) => applyFoodFilters(data, filters),
  });
}

export function useFoodById(id: number | null) {
  return useQuery({
    queryKey: foodKeys.detail(id ?? 0),
    queryFn: () => foodApi.getById(id!),
    enabled: id !== null && id > 0,
  });
}

export function useCreateFood() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: FoodRequest) => foodApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: foodKeys.lists() });
    },
  });
}

export function useUpdateFood() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: FoodRequest }) =>
      foodApi.update(id, payload),
    onSuccess: (updatedFood) => {
      queryClient.setQueryData(foodKeys.detail(updatedFood.id), updatedFood);
      queryClient.invalidateQueries({ queryKey: foodKeys.lists() });
    },
  });
}

export function useDeactivateFood() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => foodApi.deactivate(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: foodKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: foodKeys.lists() });
    },
  });
}

// Updates the cached food list with the latest food response.
function updateFoodInCache(
  queryClient: ReturnType<typeof useQueryClient>,
  updatedFood: FoodResponse
) {
  queryClient.setQueryData<FoodResponse[]>(
    foodKeys.lists(),
    (currentFoods) =>
      currentFoods?.map((food) =>
        food.id === updatedFood.id ? updatedFood : food
      )
  );
}

// Upload or replace a food image.
export function useUploadFoodImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ foodId, file }: { foodId: number; file: File }) =>
      foodApi.uploadImage(foodId, file),

    onSuccess: (updatedFood) => {
      queryClient.setQueryData(
        foodKeys.detail(updatedFood.id),
        updatedFood
      );

      updateFoodInCache(queryClient, updatedFood);

      queryClient.invalidateQueries({
        queryKey: foodKeys.lists(),
      });
    },
  });
}

// Remove a food image.
export function useRemoveFoodImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (foodId: number) => foodApi.removeImage(foodId),

    onSuccess: (updatedFood) => {
      queryClient.setQueryData(
        foodKeys.detail(updatedFood.id),
        updatedFood
      );

      updateFoodInCache(queryClient, updatedFood);

      queryClient.invalidateQueries({
        queryKey: foodKeys.lists(),
      });
    },
  });
}
