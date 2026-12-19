import { useMemo, useState } from "react";
import { Loader2, Plus, Search, Sparkles } from "lucide-react";

import { useFoods } from "../../hooks/useFoods";
import { calculateScaledNutrition } from "../../services/nutrition.service";
import {
  DIETARY_LABELS,
  DIETARY_TYPES,
  NUTRITION_UNITS,
  UNIT_LABELS,
  type DietaryType,
  type FoodResponse,
  type NutritionUnit,
} from "../types/food.types";
import type {
  MacroImpactPreview,
  MacroTargets,
  MealItemRequest,
  MealNutritionResponse,
  MealType,
} from "../types/nutrition.types";

interface QuickFoodComposerProps {
  targetMealType: MealType;
  onTargetMealTypeChange: (mealType: MealType) => void;
  currentTotals: MealNutritionResponse;
  targets: MacroTargets;
  onAddMealItem: (mealType: MealType, payload: MealItemRequest) => void;
  isSubmitting?: boolean;
  prefillFood?: FoodResponse | null;
  prefillQuantity?: number | null;
}

const MEAL_OPTIONS: { value: MealType; label: string }[] = [
  { value: "BREAKFAST", label: "Breakfast" },
  { value: "LUNCH", label: "Lunch" },
  { value: "DINNER", label: "Dinner" },
  { value: "SNACK", label: "Snacks" },
];

const getDietDot = (type?: DietaryType): string => {
  switch (type) {
    case "VEGETARIAN":
      return "bg-emerald-500";
    case "VEGAN":
      return "bg-green-400";
    case "NON_VEGETARIAN":
      return "bg-rose-500";
    default:
      return "bg-slate-400";
  }
};

const round1 = (val: number) => Math.round(val * 10) / 10;

export default function QuickFoodComposer({
  targetMealType,
  onTargetMealTypeChange,
  currentTotals,
  targets,
  onAddMealItem,
  isSubmitting = false,
  prefillFood = null,
  prefillQuantity = null,
}: QuickFoodComposerProps) {
  const [search, setSearch] = useState(prefillFood?.name ?? "");
  const [dietaryFilter, setDietaryFilter] = useState<DietaryType | "ALL">("ALL");
  const [selectedFoodId, setSelectedFoodId] = useState<number | null>(
    prefillFood?.id ?? null
  );
  const [quantityInput, setQuantityInput] = useState<string>(
    prefillQuantity && prefillQuantity > 0
      ? String(prefillQuantity)
      : prefillFood
      ? String(prefillFood.nutritionBasisQuantity)
      : "100"
  );
  const [unit, setUnit] = useState<NutritionUnit>(
    prefillFood?.nutritionBasisUnit ?? "GRAM"
  );

  const { data: foods = [], isLoading } = useFoods({
    search,
    dietaryType: dietaryFilter,
    category: "ALL",
    sortBy: "protein_desc",
    onlyActive: true,
  });

  const selectedFood: FoodResponse | null = useMemo(() => {
    if (foods.length === 0) return prefillFood;
    return foods.find((f) => f.id === selectedFoodId) ?? foods[0];
  }, [foods, selectedFoodId, prefillFood]);

  const parsedQty = Number(quantityInput);
  const isValidQty = Number.isFinite(parsedQty) && parsedQty >= 0.001;

  const impactPreview: MacroImpactPreview | null = useMemo(() => {
    if (!selectedFood || !isValidQty) return null;

    const added = calculateScaledNutrition(selectedFood, parsedQty);
    const projectedCalories = Math.round(
      currentTotals.totalCalories + added.calories
    );
    const projectedProtein = round1(currentTotals.totalProtein + added.protein);
    const projectedProteinPct =
      targets.protein > 0
        ? Math.round((projectedProtein / targets.protein) * 100)
        : 0;

    return {
      addedCalories: added.calories,
      addedProtein: added.protein,
      addedCarbohydrates: added.carbohydrates,
      addedFats: added.fats,
      addedFiber: added.fiber,
      projectedCalories,
      projectedProtein,
      projectedProteinPct,
    };
  }, [selectedFood, isValidQty, parsedQty, currentTotals, targets]);

  const activeMealLabel =
    MEAL_OPTIONS.find((m) => m.value === targetMealType)?.label ?? "Meal";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFood || !isValidQty || isSubmitting) return;

    onAddMealItem(targetMealType, {
      foodId: selectedFood.id,
      quantity: parsedQty,
      unit,
    });
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5 dark:border-white/[0.08] dark:bg-[#111622]">
      {/* Header */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Quick Food Composer
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Select food, set portion, and preview macro impact before logging
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-3.5 space-y-3.5">
        {/* Search Bar */}
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search food database... (e.g. Oats, Paneer)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:border-white/[0.09] dark:bg-[#0D111A] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#0D111A]"
          />
        </div>

        {/* Dietary Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", ...DIETARY_TYPES] as const).map((type) => {
            const isActive = dietaryFilter === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setDietaryFilter(type)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/40"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-white/[0.05] dark:text-slate-400 dark:hover:bg-white/[0.09] dark:hover:text-slate-200"
                }`}
              >
                {type === "ALL" ? "All" : DIETARY_LABELS[type]}
              </button>
            );
          })}
        </div>

        {/* Compact Food Picker List */}
        <div className="max-h-44 space-y-1.5 overflow-y-auto pr-0.5">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-xs text-slate-400">
              <Loader2 size={14} className="animate-spin" />
              Loading food catalog...
            </div>
          ) : foods.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-400 dark:border-white/[0.08]">
              No matching foods found. Try another filter.
            </div>
          ) : (
            foods.slice(0, 8).map((food) => {
              const isSelected = selectedFood?.id === food.id;

              return (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => {
                    setSelectedFoodId(food.id);
                    setUnit(food.nutritionBasisUnit);
                    setQuantityInput(String(food.nutritionBasisQuantity));
                  }}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                    isSelected
                      ? "border-emerald-500/50 bg-emerald-50/70 dark:border-emerald-500/40 dark:bg-emerald-500/10"
                      : "border-slate-200/80 bg-slate-50/40 hover:border-slate-300 dark:border-white/[0.06] dark:bg-[#0D111A] dark:hover:border-white/[0.14]"
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                      {food.name}{" "}
                      <span className="font-normal text-slate-500 tabular-nums dark:text-slate-400">
                        • {Math.round(food.calories)} kcal /{" "}
                        {food.nutritionBasisQuantity}{" "}
                        {UNIT_LABELS[food.nutritionBasisUnit]}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      P {food.protein}g • C {food.carbohydrates}g • F {food.fats}g
                    </p>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200/80 dark:bg-white/[0.06] dark:text-slate-200 dark:ring-white/[0.08]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${getDietDot(food.dietaryType)}`}
                    />
                    {DIETARY_LABELS[food.dietaryType]}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Portion Controls: Meal | Qty | Unit */}
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label
              htmlFor="composer-meal"
              className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              Meal
            </label>
            <select
              id="composer-meal"
              value={targetMealType}
              onChange={(e) =>
                onTargetMealTypeChange(e.target.value as MealType)
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-white/[0.09] dark:bg-[#0D111A] dark:text-slate-100"
            >
              {MEAL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="composer-qty"
              className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              Qty
            </label>
            <input
              id="composer-qty"
              type="number"
              min={0.001}
              step="any"
              value={quantityInput}
              onChange={(e) => setQuantityInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-2 text-xs font-semibold text-slate-800 tabular-nums focus:border-emerald-500 focus:outline-none dark:border-white/[0.09] dark:bg-[#0D111A] dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="composer-unit"
              className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              Unit
            </label>
            <select
              id="composer-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as NutritionUnit)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-white/[0.09] dark:bg-[#0D111A] dark:text-slate-100"
            >
              {NUTRITION_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u} ({UNIT_LABELS[u]})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Macro Impact Preview Box */}
        {impactPreview && (
          <div className="rounded-xl border border-cyan-200 bg-cyan-50/70 px-3.5 py-2.5 dark:border-cyan-500/30 dark:bg-cyan-500/10">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-800 tabular-nums dark:text-cyan-300">
              <Sparkles size={13} className="shrink-0" />
              <span>
                Impact: +{impactPreview.addedProtein}g Protein (
                {currentTotals.totalProtein}g → {impactPreview.projectedProtein}
                g) • +{impactPreview.addedCalories} kcal
              </span>
            </div>
            <p className="mt-1 text-[11px] text-cyan-700/80 tabular-nums dark:text-cyan-200/70">
              Target {targets.protein}g • New {impactPreview.projectedProtein}g
              ({impactPreview.projectedProteinPct}%) • Day total{" "}
              {impactPreview.projectedCalories.toLocaleString("en-IN")} /{" "}
              {targets.calories.toLocaleString("en-IN")} kcal
            </p>
          </div>
        )}

        {/* Primary Action Button */}
        <button
          type="submit"
          disabled={!selectedFood || !isValidQty || isSubmitting}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Adding to {activeMealLabel}...
            </>
          ) : (
            <>
              <Plus size={15} />
              Add Item to {activeMealLabel}
            </>
          )}
        </button>
      </form>
    </section>
  );
}