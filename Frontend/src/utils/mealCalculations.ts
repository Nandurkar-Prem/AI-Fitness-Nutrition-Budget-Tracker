import type {
  FoodCatalogOption,
  MealTemplateItem,
  MealTemplateItemInput,
  MealTemplateResponse,
} from "../components/types/meals";

const round1 = (value: number) => Math.round(value * 10) / 10;

export function scaleFoodToItem(
  food: FoodCatalogOption,
  quantity: number
): MealTemplateItem {
  const safeQty = Math.max(0, Number.isFinite(quantity) ? quantity : 0);
  const ratio = food.baseQuantity > 0 ? safeQty / food.baseQuantity : 0;

  return {
    foodId: food.id,
    foodName: food.name,
    brand: food.brand,
    quantity: safeQty,
    calories: Math.round(food.caloriesPerBase * ratio),
    protein: round1(food.proteinPerBase * ratio),
    carbohydrates: round1(food.carbsPerBase * ratio),
    fats: round1(food.fatsPerBase * ratio),
    fiber: round1(food.fiberPerBase * ratio),
    cost: round1(food.costPerBase * ratio),
  };
}

export function summarizeItems(items: MealTemplateItem[]) {
  const totals = items.reduce(
    (acc, item) => {
      acc.calories += item.calories || 0;
      acc.protein += item.protein || 0;
      acc.carbohydrates += item.carbohydrates || 0;
      acc.fats += item.fats || 0;
      acc.fiber += item.fiber || 0;
      acc.cost += item.cost || 0;
      return acc;
    },
    {
      calories: 0,
      protein: 0,
      carbohydrates: 0,
      fats: 0,
      fiber: 0,
      cost: 0,
    }
  );

  return {
    totalCalories: Math.round(totals.calories),
    totalProtein: round1(totals.protein),
    totalCarbohydrates: round1(totals.carbohydrates),
    totalFats: round1(totals.fats),
    totalFiber: round1(totals.fiber),
    totalCost: round1(totals.cost),
  };
}

export function toTemplateItemInputs(
  items: MealTemplateItem[]
): MealTemplateItemInput[] {
  return items.map(({ foodId, quantity }) => ({ foodId, quantity }));
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 1,
  }).format(amount || 0);
}

export function getProteinSharePercent(meal: MealTemplateResponse): number {
  const proteinCalories = (meal.totalProtein || 0) * 4;
  if (!meal.totalCalories || meal.totalCalories <= 0) return 0;
  return Math.min(100, Math.round((proteinCalories / meal.totalCalories) * 100));
}