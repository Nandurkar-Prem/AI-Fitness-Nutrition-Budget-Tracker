import React from "react";
import { X, Pencil, Trash2, Plus, Loader2 } from "lucide-react";
import type { MealTemplateResponse } from "../types/meals";
import { formatInr, getProteinSharePercent } from "../../utils/mealCalculations";

interface MealDetailDrawerProps {
  meal: MealTemplateResponse | null;
  isLogging: boolean;
  onClose: () => void;
  onEdit: (meal: MealTemplateResponse) => void;
  onDelete: (meal: MealTemplateResponse) => void;
  onLogToToday: (meal: MealTemplateResponse) => void;
}

export const MealDetailDrawer: React.FC<MealDetailDrawerProps> = ({
  meal,
  isLogging,
  onClose,
  onEdit,
  onDelete,
  onLogToToday,
}) => {
  if (!meal) return null;

  const proteinShare = getProteinSharePercent(meal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/[0.1] dark:bg-[#111622]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-white/[0.08]">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:bg-[#0D111A] dark:text-slate-300">
                {meal.mealType}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-[#0D111A] dark:text-slate-400">
                {meal.dietaryType}
              </span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
              {meal.name}
            </h2>
            <p className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
              Logged {meal.timesLogged} times · Est. {formatInr(meal.totalCost)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {meal.imageUrl && (
            <img
              src={meal.imageUrl}
              alt={meal.name}
              className="h-44 w-full rounded-xl border border-slate-200 object-cover dark:border-white/[0.08]"
            />
          )}

          {/* Totals Grid */}
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#0D111A]">
              <p className="text-[10px] uppercase text-slate-400">Kcal</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {meal.totalCalories}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#0D111A]">
              <p className="text-[10px] uppercase text-cyan-400">Protein</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {meal.totalProtein}g
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#0D111A]">
              <p className="text-[10px] uppercase text-amber-400">Carbs</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {meal.totalCarbohydrates}g
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#0D111A]">
              <p className="text-[10px] uppercase text-slate-400">Fats</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {meal.totalFats}g
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#0D111A]">
              <p className="text-[10px] uppercase text-slate-400">Fiber</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {meal.totalFiber}g
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#0D111A]">
              <p className="text-[10px] uppercase text-emerald-400">Cost</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-emerald-400">
                {formatInr(meal.totalCost)}
              </p>
            </div>
          </div>

          {/* Protein Share */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/[0.06] dark:bg-[#0D111A]">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Protein Calorie Share
              </span>
              <span className="font-semibold tabular-nums text-cyan-400">
                {proteinShare}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#111622]">
              <div
                className="h-full rounded-full bg-cyan-400"
                style={{ width: `${proteinShare}%` }}
              />
            </div>
          </div>

          {/* Ingredient Breakdown */}
          <div>
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Ingredients ({meal.items.length})
            </h3>
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08]">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 dark:bg-[#0D111A] dark:text-slate-400">
                  <tr>
                    <th className="px-3.5 py-2.5">Item</th>
                    <th className="px-2.5 py-2.5 text-right">Qty</th>
                    <th className="px-2.5 py-2.5 text-right">Kcal</th>
                    <th className="px-2.5 py-2.5 text-right">P</th>
                    <th className="px-3.5 py-2.5 text-right">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                  {meal.items.map((item, idx) => (
                    <tr key={`${item.foodId}-${idx}`}>
                      <td className="px-3.5 py-2.5">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {item.foodName}
                        </p>
                        {item.brand && (
                          <p className="text-[11px] text-slate-400">
                            {item.brand}
                          </p>
                        )}
                      </td>
                      <td className="px-2.5 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {item.quantity}g
                      </td>
                      <td className="px-2.5 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {item.calories}
                      </td>
                      <td className="px-2.5 py-2.5 text-right tabular-nums text-cyan-400">
                        {item.protein}g
                      </td>
                      <td className="px-3.5 py-2.5 text-right tabular-nums text-emerald-400">
                        {formatInr(item.cost ?? 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-6 py-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(meal)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:border-cyan-500/40 hover:text-cyan-400 dark:border-white/[0.08] dark:text-slate-200"
            >
              <Pencil className="h-3.5 w-3.5" />
              Update
            </button>
            <button
              type="button"
              onClick={() => onDelete(meal)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>

          <button
            type="button"
            disabled={isLogging}
            onClick={() => onLogToToday(meal)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {isLogging ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Log to Today
          </button>
        </div>
      </div>
    </div>
  );
};