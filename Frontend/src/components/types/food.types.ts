export type NutritionUnit = 'GRAM' | 'ML' | 'PIECE';

export type DietaryType = 'VEG' | 'NON_VEG' | 'VEGAN' | 'EGGETARIAN';

export type FoodCategory =
  | 'PROTEIN'
  | 'GRAINS'
  | 'DAIRY'
  | 'LEGUMES'
  | 'FRUITS'
  | 'VEGETABLES'
  | 'NUTS_SEEDS'
  | 'SUPPLEMENTS'
  | 'BEVERAGES';

export interface FoodResponse {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  nutrientHighlights: string[];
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
  ML: 'ml',
  PIECE: 'pc',
};

export const CATEGORY_LABELS: Record<FoodCategory, string> = {
  PROTEIN: 'Protein',
  GRAINS: 'Grains & Cereals',
  DAIRY: 'Dairy',
  LEGUMES: 'Dal & Legumes',
  FRUITS: 'Fruits',
  VEGETABLES: 'Vegetables',
  NUTS_SEEDS: 'Nuts & Seeds',
  SUPPLEMENTS: 'Supplements',
  BEVERAGES: 'Beverages',
};