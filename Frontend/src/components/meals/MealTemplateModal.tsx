import React, { useMemo, useState } from "react";
import { X, Plus, Trash2, Loader2, Save } from "lucide-react";
import type {
  CreateMealTemplateRequest,
  DietaryType,
  FoodCatalogOption,
  MealTemplateItem,
  MealTemplateResponse,
  MealType,
} from "../types/meals";
import {
  formatInr,
  scaleFoodToItem,
  summarizeItems,
  toTemplateItemInputs,
} from "../../utils/mealCalculations";

interface MealTemplateModalProps {
  isOpen: boolean;
  editingMeal: MealTemplateResponse | null;
  foodCatalog: FoodCatalogOption[];
  isSubmitting: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onSubmit: (
    payload: CreateMealTemplateRequest,
    editingId?: number
  ) => Promise<void> | void;
}

interface MealTemplateFormProps {
  editingMeal: MealTemplateResponse | null;
  foodCatalog: FoodCatalogOption[];
  isSubmitting: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onSubmit: (
    payload: CreateMealTemplateRequest,
    editingId?: number
  ) => Promise<void> | void;
}

const MEAL_TYPES: MealType[] = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"];
const DIETARY_TYPES: DietaryType[] = [
  "VEG",
  "VEGAN",
  "EGGETARIAN",
  "NON_VEG",
];

const MealTemplateForm: React.FC<MealTemplateFormProps> = ({
  editingMeal,
  foodCatalog,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}) => {
  const firstFood = foodCatalog[0];

  const [name, setName] = useState(() => editingMeal?.name ?? "");
  const [mealType, setMealType] = useState<MealType>(
    () => editingMeal?.mealType ?? "BREAKFAST"
  );
  const [dietaryType, setDietaryType] = useState<DietaryType>(
    () => editingMeal?.dietaryType ?? "VEG"
  );
  const [imageUrl, setImageUrl] = useState(() => editingMeal?.imageUrl ?? "");
  const [items, setItems] = useState<MealTemplateItem[]>(() =>
    editingMeal ? editingMeal.items.map((item) => ({ ...item })) : []
  );
  const [selectedFoodId, setSelectedFoodId] = useState<number>(
    () => firstFood?.id ?? 0
  );
  const [selectedQty, setSelectedQty] = useState<number>(
    () => firstFood?.baseQuantity ?? 100
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const liveTotals = useMemo(() => summarizeItems(items), [items]);
  const isUpdateMode = Boolean(editingMeal);

  const handleFoodSelectChange = (foodId: number) => {
    setSelectedFoodId(foodId);
    const food = foodCatalog.find((f) => f.id === foodId);
    if (food) setSelectedQty(food.baseQuantity);
  };

  const handleAddIngredient = () => {
    const food = foodCatalog.find((f) => f.id === selectedFoodId);
    if (!food) return;

    setItems((prev) => [...prev, scaleFoodToItem(food, selectedQty)]);
    setValidationError(null);
  };

  const handleItemQuantityChange = (index: number, nextQty: number) => {
    const safeQty = Math.max(0, Number.isFinite(nextQty) ? nextQty : 0);
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const catalogFood = foodCatalog.find((f) => f.id === item.foodId);
        if (catalogFood) {
          return {
            ...scaleFoodToItem(catalogFood, safeQty),
            id: item.id,
          };
        }
        const ratio = item.quantity > 0 ? safeQty / item.quantity : 0;
        return {
          ...item,
          quantity: safeQty,
          calories: Math.round(item.calories * ratio),
          protein: Math.round(item.protein * ratio * 10) / 10,
          carbohydrates: Math.round(item.carbohydrates * ratio * 10) / 10,
          fats: Math.round(item.fats * ratio * 10) / 10,
          fiber: Math.round(item.fiber * ratio * 10) / 10,
          cost: Math.round((item.cost ?? 0) * ratio * 10) / 10,
        };
      })
    );
  };

  const handleRemoveIngredient = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setValidationError("Please enter a meal template name.");
      return;
    }
    if (items.length === 0) {
      setValidationError("Add at least one ingredient to save this template.");
      return;
    }

    setValidationError(null);

    const payload: CreateMealTemplateRequest = {
      name: trimmedName,
      mealType,
      dietaryType,
      imageUrl: imageUrl.trim() ? imageUrl.trim() : null,
      items: toTemplateItemInputs(items),
    };

    await onSubmit(payload, editingMeal?.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/[0.1] dark:bg-[#111622]">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/[0.08]">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {isUpdateMode ? "Update Meal Template" : "Create Meal Template"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isUpdateMode
                ? `Editing "${editingMeal?.name}" — macros and ₹ cost recalculate live`
                : "Build a reusable multi-item combo for 1-click logging"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleFormSubmit}
          className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
        >
          {(validationError || errorMessage) && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-400">
              {validationError || errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Template Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Paneer & Dal Power Lunch"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Meal Slot
              </label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value as MealType)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              >
                {MEAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Dietary Type
              </label>
              <select
                value={dietaryType}
                onChange={(e) => setDietaryType(e.target.value as DietaryType)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              >
                {DIETARY_TYPES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Image URL (optional)
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/paneer-bowl.jpg"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/[0.06] dark:bg-[#0D111A]">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Add Ingredient
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                value={selectedFoodId}
                onChange={(e) => handleFoodSelectChange(Number(e.target.value))}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#111622] dark:text-white"
              >
                {foodCatalog.map((food) => (
                  <option key={food.id} value={food.id}>
                    {food.name} ({food.baseQuantity}
                    {food.unitLabel} · {formatInr(food.costPerBase)})
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                value={selectedQty}
                onChange={(e) => setSelectedQty(Number(e.target.value))}
                aria-label="Quantity"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-emerald-500 focus:outline-none sm:w-28 dark:border-white/[0.08] dark:bg-[#111622] dark:text-white"
              />

              <button
                type="button"
                onClick={handleAddIngredient}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Ingredients ({items.length})</span>
              <span className="tabular-nums">
                Est. Total: {formatInr(liveTotals.totalCost)}
              </span>
            </div>

            {items.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 py-6 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                No ingredients yet. Select a food above and click Add.
              </div>
            ) : (
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={`${item.foodId}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-white/[0.06] dark:bg-[#0D111A]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {item.foodName}
                      </p>
                      <p className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {item.calories} kcal · {item.protein}g P ·{" "}
                        {item.carbohydrates}g C · {item.fats}g F ·{" "}
                        {formatInr(item.cost ?? 0)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={item.quantity}
                        onChange={(e) =>
                          handleItemQuantityChange(idx, Number(e.target.value))
                        }
                        aria-label={`Quantity for ${item.foodName}`}
                        className="w-20 rounded-md border border-slate-200 bg-white px-2 py-1 text-right text-xs tabular-nums text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#111622] dark:text-white"
                      />
                      <span className="text-xs text-slate-400">g/pcs</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveIngredient(idx)}
                        aria-label={`Remove ${item.foodName}`}
                        className="rounded p-1 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-5 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-white/[0.06] dark:bg-[#0D111A]">
            <div>
              <p className="text-[10px] uppercase text-slate-400">Calories</p>
              <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {liveTotals.totalCalories}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-cyan-400">Protein</p>
              <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {liveTotals.totalProtein}g
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-amber-400">Carbs</p>
              <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {liveTotals.totalCarbohydrates}g
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-400">Fats</p>
              <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {liveTotals.totalFats}g
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-emerald-400">Cost</p>
              <p className="text-sm font-semibold tabular-nums text-emerald-400">
                {formatInr(liveTotals.totalCost)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.04]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isUpdateMode ? "Update Template" : "Save Template"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const MealTemplateModal: React.FC<MealTemplateModalProps> = ({
  isOpen,
  editingMeal,
  ...rest
}) => {
  if (!isOpen) return null;

  const formKey = editingMeal ? `edit-${editingMeal.id}` : "create-new";

  return <MealTemplateForm key={formKey} editingMeal={editingMeal} {...rest} />;
};