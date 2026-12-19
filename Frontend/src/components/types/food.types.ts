export const NUTRITION_UNITS = ['GRAM', 'MILLILITER', 'PIECE'] as const;
export type NutritionUnit = (typeof NUTRITION_UNITS)[number];

export const DIETARY_TYPES = [
  'VEGAN',
  'VEGETARIAN',
  'NON_VEGETARIAN',
] as const;
export type DietaryType = (typeof DIETARY_TYPES)[number];

export const FOOD_CATEGORIES = [
  'FRUITS',
  'VEGETABLES',
  'GRAINS',
  'DAIRY',
  'MEAT',
  'SEAFOOD',
  'NUTS_AND_SEEDS',
  'LEGUMES',
  'BEVERAGES',
  'PREPARED_MEALS',
  'SNACKS',
  'CONDIMENTS',
  'BAKERY',
  'OTHER',
] as const;
export type FoodCategory = (typeof FOOD_CATEGORIES)[number];

export interface FoodRequest {
  name: string;
  description?: string;
  category: FoodCategory;
  nutritionBasisQuantity: number;
  nutritionBasisUnit: NutritionUnit;
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
  dietaryType: DietaryType;
  imageUrl?: string;
  nutrientHighlights?: string[];
}

export interface FoodResponse {
  id: number;
  name: string;
  description: string | null;
  category: FoodCategory;
  nutritionBasisQuantity: number;
  nutritionBasisUnit: NutritionUnit;
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
  dietaryType: DietaryType;
  active: boolean;
  imageUrl: string | null;
  nutrientHighlights: string[] | null;
  createdAt?: string;
  updatedAt?: string;
}

export type FoodSortOption =
  | 'name_asc'
  | 'protein_desc'
  | 'calories_asc'
  | 'calories_desc'
  | 'fiber_desc';

export interface FoodFilterParams {
  search?: string;
  category?: FoodCategory | 'ALL';
  dietaryType?: DietaryType | 'ALL';
  onlyActive?: boolean;
  sortBy?: FoodSortOption;
}

export const UNIT_LABELS: Record<NutritionUnit, string> = {
  GRAM: 'g',
  MILLILITER: 'ml',
  PIECE: 'pc',
};

export const DIETARY_LABELS: Record<DietaryType, string> = {
  VEGAN: 'Vegan',
  VEGETARIAN: 'Vegetarian',
  NON_VEGETARIAN: 'Non-Veg',
};

export const CATEGORY_LABELS: Record<FoodCategory, string> = {
  FRUITS: 'Fruits',
  VEGETABLES: 'Vegetables',
  GRAINS: 'Grains & Cereals',
  DAIRY: 'Dairy',
  MEAT: 'Meat',
  SEAFOOD: 'Seafood',
  NUTS_AND_SEEDS: 'Nuts & Seeds',
  LEGUMES: 'Dal & Legumes',
  BEVERAGES: 'Beverages',
  PREPARED_MEALS: 'Prepared Meals',
  SNACKS: 'Snacks',
  CONDIMENTS: 'Condiments',
  BAKERY: 'Bakery',
  OTHER: 'Other',
};