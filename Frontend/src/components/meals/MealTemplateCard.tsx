import React from "react";
import {
  Pencil,
  Trash2,
  Plus,
  Check,
  Loader2,
  UtensilsCrossed,
  Repeat,
} from "lucide-react";
import type { MealTemplateResponse } from "../types/meals";
import { formatInr, getProteinSharePercent } from "../../utils/mealCalculations";

interface MealTemplateCardProps {
  meal: MealTemplateResponse;
  isLogging: boolean;
  justLogged: boolean;
  onInspect: (meal: MealTemplateResponse) => void;
  onUpdate: (meal: MealTemplateResponse) => void;
  onDelete: (meal: MealTemplateResponse) => void;
  onLogToToday: (meal: MealTemplateResponse) => void;
}

const DIETARY_BADGE_MAP: Record<
  MealTemplateResponse["dietaryType"],
  { label: string; dotClass: string }
> = {
  VEG: { label: "Veg", dotClass: "bg-emerald-400" },
  VEGAN: { label: "Vegan", dotClass: "bg-lime-400" },
  EGGETARIAN: { label: "Egg", dotClass: "bg-amber-400" },
  NON_VEG: { label: "Non-Veg", dotClass: "bg-rose-400" },
};

export const MealTemplateCard: React.FC<MealTemplateCardProps> = ({
  meal,
  isLogging,
  justLogged,
  onInspect,
  onUpdate,
  onDelete,
  onLogToToday,
}) => {
  const diet = DIETARY_BADGE_MAP[meal.dietaryType];
  const proteinShare = getProteinSharePercent(meal);
  const previewItems = meal.items.slice(0, 3);
  const remainingCount = Math.max(0, meal.items.length - previewItems.length);

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#111622] dark:hover:border-emerald-500/40">
      <div>
        {/* Top Row: Badges & Update/Delete */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:bg-[#0D111A] dark:text-slate-300">
              {meal.mealType}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-[#0D111A] dark:text-slate-400">
              <span className={`h-1.5 w-1.5 rounded-full ${diet.dotClass}`} />
              {diet.label}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onUpdate(meal)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 transition hover:border-cyan-500/40 hover:text-cyan-500 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-200 dark:hover:text-cyan-400"
              title="Update template"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Update</span>
            </button>

            <button
              type="button"
              onClick={() => onDelete(meal)}
              aria-label={`Delete ${meal.name}`}
              title="Delete template"
              className="rounded-lg border border-transparent p-1.5 text-slate-400 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Title & Cost */}
        <div className="mt-3 flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onInspect(meal)}
            className="text-left"
          >
            <h3 className="text-base font-semibold text-slate-900 transition group-hover:text-emerald-500 dark:text-white dark:group-hover:text-emerald-400">
              {meal.name}
            </h3>
          </button>
          <span className="shrink-0 rounded-lg bg-emerald-500/10 px-2 py-1 text-xs font-semibold tabular-nums text-emerald-500 dark:text-emerald-400">
            {formatInr(meal.totalCost)}
          </span>
        </div>

        {/* Macro Strip */}
        <div className="mt-3 grid grid-cols-4 gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center dark:border-white/[0.06] dark:bg-[#0D111A]">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Kcal
            </p>
            <p className="mt-0.5 text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
              {meal.totalCalories}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-cyan-400">
              Protein
            </p>
            <p className="mt-0.5 text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
              {meal.totalProtein}g
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-amber-400">
              Carbs
            </p>
            <p className="mt-0.5 text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
              {meal.totalCarbohydrates}g
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Fats
            </p>
            <p className="mt-0.5 text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
              {meal.totalFats}g
            </p>
          </div>
        </div>

        {/* Protein Share Bar */}
        <div className="mt-2.5">
          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Protein calorie share</span>
            <span className="tabular-nums font-medium text-cyan-400">
              {proteinShare}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0D111A]">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all"
              style={{ width: `${proteinShare}%` }}
            />
          </div>
        </div>

        {/* Ingredient Preview */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {previewItems.map((item, idx) => (
            <span
              key={`${item.foodId}-${idx}`}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] tabular-nums text-slate-600 dark:border-white/[0.06] dark:bg-[#0D111A] dark:text-slate-300"
            >
              <UtensilsCrossed className="h-2.5 w-2.5 text-slate-400" />
              {item.foodName} · {item.quantity}g
            </span>
          ))}
          {remainingCount > 0 && (
            <button
              type="button"
              onClick={() => onInspect(meal)}
              className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-500 hover:underline"
            >
              +{remainingCount} more
            </button>
          )}
        </div>
      </div>

      {/* Footer: Usage + 1-Click Log */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-white/[0.06]">
        <span className="inline-flex items-center gap-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
          <Repeat className="h-3.5 w-3.5" />
          Logged {meal.timesLogged}x
        </span>

        <button
          type="button"
          disabled={isLogging}
          onClick={() => onLogToToday(meal)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            justLogged
              ? "bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40"
              : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
          }`}
        >
          {isLogging ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : justLogged ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          {justLogged ? "Logged" : "Log to Today"}
        </button>
      </div>
    </article>
  );
};