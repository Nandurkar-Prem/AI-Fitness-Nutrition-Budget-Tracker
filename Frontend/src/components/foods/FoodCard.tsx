
import type React from 'react';
import { ArrowUpRight, ImageOff, Sparkles } from 'lucide-react';
import {
  CATEGORY_LABELS,
  UNIT_LABELS,
  type FoodResponse,
} from '../../components/types/food.types';
import { DietaryBadge } from './DietaryBadge';

interface FoodCardProps {
  food: FoodResponse;
  onSelect: (food: FoodResponse) => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({ food, onSelect }) => {
  const protein = food.protein ?? 0;
  const carbohydrates = food.carbohydrates ?? 0;
  const fats = food.fats ?? 0;
  const fiber = food.fiber ?? 0;
  const calories = food.calories ?? 0;
  const highlights = food.nutrientHighlights ?? [];

  const pKcal = protein * 4;
  const cKcal = carbohydrates * 4;
  const fKcal = fats * 9;
  const totalMacroKcal = pKcal + cKcal + fKcal || 1;

  const pPct = (pKcal / totalMacroKcal) * 100;
  const cPct = (cKcal / totalMacroKcal) * 100;
  const fPct = (fKcal / totalMacroKcal) * 100;

  return (
    <button
      type="button"
      onClick={() => onSelect(food)}
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-all duration-150 hover:border-emerald-500/50 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-white/[0.08] dark:bg-[#111622] dark:hover:border-emerald-500/40"
    >
      <div className="w-full">
        {/* Food Image */}
        {food.imageUrl ? (
          <img
            src={food.imageUrl}
            alt={food.name}
            loading="lazy"
            className="h-40 w-full object-cover"
          />
        ) : (
          <div className="flex h-40 w-full flex-col items-center justify-center gap-2 bg-slate-50 dark:bg-[#0D111A]">
            <ImageOff className="h-7 w-7 text-slate-300 dark:text-slate-600" />
            <span className="text-xs text-slate-400">
              No image available
            </span>
          </div>
        )}

        <div className="p-5">
          {/* Category + Dietary Indicator */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:bg-[#0D111A] dark:text-slate-400">
              {CATEGORY_LABELS[food.category] ?? food.category}
            </span>
            <DietaryBadge type={food.dietaryType} />
          </div>

          {/* Title */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold tracking-tight text-slate-900 group-hover:text-emerald-600 dark:text-slate-100 dark:group-hover:text-emerald-400">
              {food.name}
            </h3>
            <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 dark:text-slate-500" />
          </div>

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {food.description ?? 'No description provided.'}
          </p>

          {/* Calories */}
          <div className="mt-4 flex items-baseline justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 dark:border-white/[0.06] dark:bg-[#0D111A]">
            <div>
              <span className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {Math.round(calories)}
              </span>
              <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                kcal
              </span>
            </div>
            <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
              per {food.nutritionBasisQuantity}{' '}
              {UNIT_LABELS[food.nutritionBasisUnit] ?? food.nutritionBasisUnit}
            </span>
          </div>

          {/* Macro Split Bar */}
          <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0D111A]">
            <div style={{ width: `${pPct}%` }} className="bg-emerald-500" title="Protein" />
            <div style={{ width: `${cPct}%` }} className="bg-sky-500" title="Carbs" />
            <div style={{ width: `${fPct}%` }} className="bg-amber-500" title="Fats" />
          </div>

          {/* Macro Grid */}
          <div className="mt-3 grid grid-cols-4 gap-2 text-center">
            <div className="rounded-lg bg-slate-50 py-1.5 dark:bg-[#0D111A]">
              <div className="text-[10px] font-medium uppercase text-slate-400">Protein</div>
              <div className="text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                {protein.toFixed(1)}g
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 py-1.5 dark:bg-[#0D111A]">
              <div className="text-[10px] font-medium uppercase text-slate-400">Carbs</div>
              <div className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                {carbohydrates.toFixed(1)}g
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 py-1.5 dark:bg-[#0D111A]">
              <div className="text-[10px] font-medium uppercase text-slate-400">Fats</div>
              <div className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                {fats.toFixed(1)}g
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 py-1.5 dark:bg-[#0D111A]">
              <div className="text-[10px] font-medium uppercase text-slate-400">Fiber</div>
              <div className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                {fiber.toFixed(1)}g
              </div>
            </div>
          </div>

          {/* Nutrient Highlights */}
          {highlights.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
              <Sparkles className="h-3 w-3 text-emerald-500" />
              {highlights.slice(0, 3).map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                >
                  {tag}
                </span>
              ))}
              {highlights.length > 3 && (
                <span className="text-[11px] tabular-nums text-slate-400">
                  +{highlights.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </button>
  );
};
