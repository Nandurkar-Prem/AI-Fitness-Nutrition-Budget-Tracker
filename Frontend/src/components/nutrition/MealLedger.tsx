import { useRef, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  Utensils,
} from "lucide-react";

import {
  CATEGORY_LABELS,
  DIETARY_LABELS,
  UNIT_LABELS,
  type DietaryType,
} from "../types/food.types";
import type {
  MealItemResponse,
  MealResponse,
  MealType,
  UpdateMealItemRequest,
} from "../types/nutrition.types";

interface MealLedgerProps {
  meals: MealResponse[];
  onUpdateItem: (payload: UpdateMealItemRequest) => void;
  onDeleteItem: (mealId: number, itemId: number) => void;
  onSelectMealForComposer: (mealType: MealType) => void;
  isUpdating?: boolean;
}

type MealFilterTab = "ALL" | MealType;

const FILTER_TABS: { value: MealFilterTab; label: string }[] = [
  { value: "ALL", label: "All Meals" },
  { value: "BREAKFAST", label: "Breakfast" },
  { value: "LUNCH", label: "Lunch" },
  { value: "DINNER", label: "Dinner" },
  { value: "SNACK", label: "Snacks" },
];

const getDietDotClass = (type?: DietaryType): string => {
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

const formatMacro = (value: number): string =>
  Number.isInteger(value) ? `${value} g` : `${value.toFixed(1)} g`;

interface MealItemRowProps {
  item: MealItemResponse;
  onCommitQuantity: (nextQty: number) => void;
  onDelete: () => void;
  disabled?: boolean;
}

function MealItemRow({
  item,
  onCommitQuantity,
  onDelete,
  disabled = false,
}: MealItemRowProps) {
  const [draftQty, setDraftQty] = useState<string>(String(item.quantity));
  const inputRef = useRef<HTMLInputElement>(null);

  const handleCommit = () => {
    const parsed = Number(draftQty);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setDraftQty(String(item.quantity));
      return;
    }
    if (parsed !== item.quantity) {
      onCommitQuantity(parsed);
    }
  };

  const dietLabel = item.dietaryType
    ? DIETARY_LABELS[item.dietaryType] ?? item.dietaryType
    : "Food";
  const categoryLabel = item.category
    ? CATEGORY_LABELS[item.category] ?? item.category
    : null;

  return (
    <tr className="group border-b border-slate-100 transition hover:bg-slate-50/70 last:border-b-0 dark:border-white/[0.05] dark:hover:bg-white/[0.02]">
      {/* Food Item Name + Diet Dot + Category Tag */}
      <td className="py-2.5 pr-3 pl-4">
        <div className="flex items-center gap-2">
          <span
            title={dietLabel}
            className={`h-2 w-2 shrink-0 rounded-full ${getDietDotClass(item.dietaryType)}`}
          />
          <span className="font-medium text-slate-800 dark:text-slate-100">
            {item.foodName}
          </span>
          {categoryLabel && (
            <span className="hidden rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 sm:inline-block dark:bg-white/[0.08] dark:text-slate-300">
              {categoryLabel}
            </span>
          )}
        </div>
      </td>

      {/* Inline Editable Serving Size */}
      <td className="px-2 py-2.5">
        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50/80 px-2 py-1 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 dark:border-white/[0.1] dark:bg-white/[0.04]">
          <input
            ref={inputRef}
            type="number"
            min={0.001}
            step="any"
            disabled={disabled}
            value={draftQty}
            onChange={(e) => setDraftQty(e.target.value)}
            onBlur={handleCommit}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              } else if (e.key === "Escape") {
                setDraftQty(String(item.quantity));
                e.currentTarget.blur();
              }
            }}
            aria-label={`Quantity for ${item.foodName}`}
            className="w-14 bg-transparent text-right text-xs font-semibold text-slate-800 tabular-nums focus:outline-none dark:text-slate-100 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span className="ml-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            {UNIT_LABELS[item.unit] ?? item.unit}
          </span>
        </div>
      </td>

      {/* Macros */}
      <td className="px-2 py-2.5 text-right text-xs font-medium text-slate-700 tabular-nums dark:text-slate-200">
        {formatMacro(item.protein)}
      </td>
      <td className="hidden px-2 py-2.5 text-right text-xs text-slate-600 tabular-nums md:table-cell dark:text-slate-300">
        {formatMacro(item.carbohydrates)}
      </td>
      <td className="hidden px-2 py-2.5 text-right text-xs text-slate-600 tabular-nums md:table-cell dark:text-slate-300">
        {formatMacro(item.fats)}
      </td>
      <td className="hidden px-2 py-2.5 text-right text-xs text-slate-500 tabular-nums lg:table-cell dark:text-slate-400">
        {formatMacro(item.fiber)}
      </td>

      {/* Calories */}
      <td className="px-2 py-2.5 text-right text-xs font-semibold text-slate-900 tabular-nums dark:text-white">
        {item.calories} kcal
      </td>

      {/* Actions */}
      <td className="py-2.5 pr-4 pl-2 text-right">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              inputRef.current?.focus();
              inputRef.current?.select();
            }}
            title="Edit serving size"
            aria-label={`Edit ${item.foodName}`}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:hover:bg-white/[0.08] dark:hover:text-slate-200"
          >
            <Pencil size={13} />
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onDelete}
            title="Remove item"
            aria-label={`Remove ${item.foodName}`}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function MealLedger({
  meals,
  onUpdateItem,
  onDeleteItem,
  onSelectMealForComposer,
  isUpdating = false,
}: MealLedgerProps) {
  const [activeTab, setActiveTab] = useState<MealFilterTab>("ALL");
  const [expandedMeals, setExpandedMeals] = useState<Record<MealType, boolean>>({
    BREAKFAST: true,
    LUNCH: true,
    DINNER: true,
    SNACK: true,
  });

  const toggleMeal = (mealType: MealType) => {
    setExpandedMeals((prev) => ({ ...prev, [mealType]: !prev[mealType] }));
  };

  const visibleMeals =
    activeTab === "ALL"
      ? meals
      : meals.filter((meal) => meal.mealType === activeTab);

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5 dark:border-white/[0.08] dark:bg-[#111622]">
      {/* Ledger Header + Filter Tabs */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200/80 pb-3.5 sm:flex-row sm:items-center dark:border-white/[0.07]">
        <div className="flex items-center gap-2">
          <Utensils
            size={17}
            className="text-emerald-600 dark:text-emerald-400"
          />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Interactive Itemized Meal Ledger
          </h2>
        </div>

        {/* Meal Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1">
          {FILTER_TABS.map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setActiveTab(tab.value);
                  if (tab.value !== "ALL") {
                    setExpandedMeals((prev) => ({
                      ...prev,
                      [tab.value]: true,
                    }));
                  }
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Meal Accordions */}
      <div className="mt-4 space-y-3.5">
        {visibleMeals.map((meal) => {
          const isExpanded = activeTab !== "ALL" || expandedMeals[meal.mealType];
          const itemCount = meal.items.length;

          return (
            <div
              key={meal.mealType}
              className="overflow-hidden rounded-xl border border-slate-200/85 bg-slate-50/40 dark:border-white/[0.07] dark:bg-[#0D111A]"
            >
              {/* Accordion Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleMeal(meal.mealType)}
                  className="flex items-center gap-2 text-left"
                >
                  {isExpanded ? (
                    <ChevronDown
                      size={16}
                      className="text-slate-400 dark:text-slate-500"
                    />
                  ) : (
                    <ChevronRight
                      size={16}
                      className="text-slate-400 dark:text-slate-500"
                    />
                  )}
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {meal.name}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    • {meal.loggedTime} •
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                    {meal.nutrition.totalCalories} kcal
                  </span>
                </button>

                <div className="flex items-center gap-3">
                  {!isExpanded && (
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      {itemCount} {itemCount === 1 ? "item" : "items"}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectMealForComposer(meal.mealType)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                  >
                    <Plus size={13} />
                    Add Food
                  </button>
                </div>
              </div>

              {/* Expanded Item Table */}
              {isExpanded && (
                <div className="border-t border-slate-200/80 bg-white dark:border-white/[0.06] dark:bg-[#111622]/70">
                  {itemCount === 0 ? (
                    <div className="flex items-center justify-between px-4 py-5 text-xs text-slate-500 dark:text-slate-400">
                      <span>No items logged for {meal.name.toLowerCase()} yet.</span>
                      <button
                        type="button"
                        onClick={() => onSelectMealForComposer(meal.mealType)}
                        className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                      >
                        + Log first item
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400 dark:border-white/[0.06] dark:text-slate-500">
                              <th className="py-2 pr-3 pl-4 font-medium">
                                Food Item
                              </th>
                              <th className="px-2 py-2 font-medium">
                                Serving Size
                              </th>
                              <th className="px-2 py-2 text-right font-medium">
                                Protein
                              </th>
                              <th className="hidden px-2 py-2 text-right font-medium md:table-cell">
                                Carbs
                              </th>
                              <th className="hidden px-2 py-2 text-right font-medium md:table-cell">
                                Fats
                              </th>
                              <th className="hidden px-2 py-2 text-right font-medium lg:table-cell">
                                Fiber
                              </th>
                              <th className="px-2 py-2 text-right font-medium">
                                Cal
                              </th>
                              <th className="py-2 pr-4 pl-2 text-right font-medium">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {meal.items.map((item) => (
                              <MealItemRow
                                key={`${item.id}-${item.quantity}`}
                                item={item}
                                disabled={isUpdating}
                                onCommitQuantity={(nextQty) =>
                                  onUpdateItem({
                                    mealId: item.mealId,
                                    itemId: item.id,
                                    quantity: nextQty,
                                    unit: item.unit,
                                  })
                                }
                                onDelete={() => onDeleteItem(item.mealId, item.id)}
                              />
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Meal Subtotal Footer */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-2 text-[11px] text-slate-500 tabular-nums dark:border-white/[0.05] dark:bg-white/[0.02] dark:text-slate-400">
                        <span>
                          {itemCount} {itemCount === 1 ? "item" : "items"} •{" "}
                          <strong className="text-slate-700 dark:text-slate-200">
                            {meal.nutrition.totalProtein}g P
                          </strong>{" "}
                          • {meal.nutrition.totalCarbohydrates}g C •{" "}
                          {meal.nutrition.totalFats}g F •{" "}
                          {meal.nutrition.totalFiber}g Fiber •{" "}
                          <strong className="text-slate-800 dark:text-white">
                            {meal.nutrition.totalCalories} kcal
                          </strong>
                        </span>

                        <button
                          type="button"
                          onClick={() => onSelectMealForComposer(meal.mealType)}
                          className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                        >
                          + Add Food
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}