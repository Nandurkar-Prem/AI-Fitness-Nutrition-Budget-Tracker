export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
export type DietaryType = "VEG" | "NON_VEG" | "VEGAN" | "EGGETARIAN";

export type MealSortOption =
  | "MOST_LOGGED"
  | "NEWEST"
  | "CALORIES_DESC"
  | "PROTEIN_DESC"
  | "COST_ASC"
  | "COST_DESC";

export interface MealTemplateItem {
  id?: number;
  foodId: number;
  foodName: string;
  brand?: string;
  quantity: number; // in grams or pieces
  calories: number; // scaled to quantity
  protein: number;
  carbohydrates: number;
  fats: number;
  fiber: number;
  cost?: number; // Estimated ingredient cost in ₹
}

export interface MealTemplateResponse {
  id: number;
  name: string;
  mealType: MealType;
  dietaryType: DietaryType;
  imageUrl: string | null;
  items: MealTemplateItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbohydrates: number;
  totalFats: number;
  totalFiber: number;
  totalCost: number; // in ₹
  timesLogged: number;
  createdAt: string;
}

export interface MealTemplateItemInput {
  foodId: number;
  quantity: number;
}

export interface CreateMealTemplateRequest {
  name: string;
  mealType: MealType;
  dietaryType: DietaryType;
  imageUrl?: string | null;
  items: MealTemplateItemInput[];
}

export type UpdateMealTemplateRequest = CreateMealTemplateRequest;

export interface FoodCatalogOption {
  id: number;
  name: string;
  brand?: string;
  dietaryType: DietaryType;
  baseQuantity: number; // e.g. 100g or 1 piece
  unitLabel: "g" | "pcs" | "ml";
  caloriesPerBase: number;
  proteinPerBase: number;
  carbsPerBase: number;
  fatsPerBase: number;
  fiberPerBase: number;
  costPerBase: number; // in ₹
}

export interface YesterdayMealSlot {
  mealType: MealType;
  label: string;
  loggedDate: string;
  items: MealTemplateItem[];
  totalCalories: number;
  totalProtein: number;
  totalCost: number;
}

export interface LoggedMealEntry {
  logId: string;
  source: "TEMPLATE" | "QUICK_COPY";
  templateId?: number;
  name: string;
  mealType: MealType;
  loggedAt: string; // ISO string
  items: MealTemplateItem[];
  totalCalories: number;
  totalProtein: number;
  totalCost: number;
}

export interface MealFiltersState {
  search: string;
  mealType: MealType | "ALL";
  dietaryType: DietaryType | "ALL";
  sortBy: MealSortOption;
}