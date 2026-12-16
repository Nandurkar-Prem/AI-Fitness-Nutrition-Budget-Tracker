import { useMemo, useState } from "react";
import { Loader2, Plus, Search, Sparkles } from "lucide-react";

import { useFoodCatalog } from "../../hooks/useNutrition";
import { calculateItemNutrition } from "../data/nutrition.mock";
import type {
  DietaryType,
  FoodCategory,
  FoodResponse,
  MacroImpactPreview,
  MacroTargets,
  MealItemRequest,
  MealNutritionResponse,
  MealType,
  NutritionUnit,
} from "../types/nutrition.types";

interface QuickFoodComposerProps {
  targetMealType: MealType;
  onTargetMealTypeChange: (mealType: MealType) => void;
  currentTotals: MealNutritionResponse;
  targets: MacroTargets;
  onAddMealItem: (mealType: MealType, payload: MealItemRequest) => void;
  isSubmitting?: boolean;
}

type QuickChipKey = "ALL" | "VEG" | "VEGAN" | "PROTEIN" | "DAIRY" | "GRAINS";

const QUICK_CHIPS: {
  key: QuickChipKey;
  label: string;
  dietaryType?: DietaryType;
  category?: FoodCategory;
}[] = [
  { key: "ALL", label: "All" },
  { key: "VEG", label: "Veg", dietaryType: "VEG" },
  { key: "VEGAN", label: "Vegan", dietaryType: "VEGAN" },
  { key: "PROTEIN", label: "Protein", category: "PROTEIN" },
  { key: "DAIRY", label: "Dairy", category: "DAIRY" },
  { key: "GRAINS", label: "Grains", category: "GRAINS" },
];

const MEAL_OPTIONS: { value: MealType; label: string }[] = [
  { value: "BREAKFAST", label: "Breakfast" },
  { value: "LUNCH", label: "Lunch" },
  { value: "DINNER", label: "Dinner" },
  { value: "SNACK", label: "Snacks" },
];

const UNIT_OPTIONS: { value: NutritionUnit; label: string }[] = [
  { value: "GRAM", label: "GRAM (g)" },
  { value: "ML", label: "ML (ml)" },
  { value: "PIECE", label: "PIECE (pc)" },
  { value: "SERVING", label: "SERVING" },
  { value: "CUP", label: "CUP" },
  { value: "TBSP", label: "TBSP" },
];

const DIET_BADGE: Record<DietaryType, { label: string; dot: string }> = {
  VEG: { label: "Veg", dot: "bg-emerald-500" },
  VEGAN: { label: "Vegan", dot: "bg-green-400" },
  EGGETARIAN: { label: "Egg", dot: "bg-amber-400" },
  NON_VEG: { label: "Non-Veg", dot: "bg-rose-500" },
};

const round1 = (val: number) => Math.round(val * 10) / 10;

export default function QuickFoodComposer({
  targetMealType,
  onTargetMealTypeChange,
  currentTotals,
  targets,
  onAddMealItem,
  isSubmitting = false,
}: QuickFoodComposerProps) {
  const [search, setSearch] = useState("");
  const [activeChip, setActiveChip] = useState<QuickChipKey>("ALL");
  const [selectedFoodId, setSelectedFoodId] = useState<number | null>(104); // Defaults to Low-Fat Paneer
  const [quantityInput, setQuantityInput] = useState<string>("150");
  const [unit, setUnit] = useState<NutritionUnit>("GRAM");

  const activeFilterMeta = QUICK_CHIPS.find((c) => c.key === activeChip);

  const { data: foods = [], isLoading } = useFoodCatalog({
    search,
    dietaryType: activeFilterMeta?.dietaryType ?? "ALL",
    category: activeFilterMeta?.category ?? "ALL",
  });

  const selectedFood: FoodResponse | null = useMemo(() => {
    if (foods.length === 0) return null;
    return foods.find((f) => f.id === selectedFoodId) ?? foods[0];
  }, [foods, selectedFoodId]);

  const parsedQty = Number(quantityInput);
  const isValidQty = Number.isFinite(parsedQty) && parsedQty > 0;

  // Live Macro Impact Simulator
  const impactPreview: MacroImpactPreview | null = useMemo(() => {
    if (!selectedFood || !isValidQty) return null;

    const added = calculateItemNutrition(selectedFood, parsedQty, unit);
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
  }, [selectedFood, isValidQty, parsedQty, unit, currentTotals, targets]);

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

        {/* Dietary & Category Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_CHIPS.map((chip) => {
            const isActive = activeChip === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => setActiveChip(chip.key)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/40"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-white/[0.05] dark:text-slate-400 dark:hover:bg-white/[0.09] dark:hover:text-slate-200"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Compact Food Picker List */}
        <div className="max-h-40 space-y-1.5 overflow-y-auto pr-0.5">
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
            foods.slice(0, 6).map((food) => {
              const isSelected = selectedFood?.id === food.id;
              const diet = DIET_BADGE[food.dietaryType];

              return (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => {
                    setSelectedFoodId(food.id);
                    setUnit(food.defaultUnit);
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
                        • {food.calories} kcal / {food.baseServingSize}g
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      P {food.protein}g • C {food.carbohydrates}g • F {food.fats}g
                    </p>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200/80 dark:bg-white/[0.06] dark:text-slate-200 dark:ring-white/[0.08]">
                    <span className={`h-1.5 w-1.5 rounded-full ${diet.dot}`} />
                    {diet.label}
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
              min={1}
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-2 py-2 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-white/[0.09] dark:bg-[#0D111A] dark:text-slate-100"
            >
              {UNIT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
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