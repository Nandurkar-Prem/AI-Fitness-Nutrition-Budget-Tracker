import React from "react";
import { Search, X } from "lucide-react";
import type {
  DietaryType,
  MealFiltersState,
  MealSortOption,
  MealType,
} from "../types/meals";

interface MealFiltersBarProps {
  filters: MealFiltersState;
  totalCount: number;
  filteredCount: number;
  onChange: (next: MealFiltersState) => void;
}

const MEAL_TYPE_OPTIONS: { value: MealType | "ALL"; label: string }[] = [
  { value: "ALL", label: "All Slots" },
  { value: "BREAKFAST", label: "Breakfast" },
  { value: "LUNCH", label: "Lunch" },
  { value: "DINNER", label: "Dinner" },
  { value: "SNACK", label: "Snack" },
];

const DIETARY_OPTIONS: { value: DietaryType | "ALL"; label: string }[] = [
  { value: "ALL", label: "All Diets" },
  { value: "VEG", label: "Veg" },
  { value: "VEGAN", label: "Vegan" },
  { value: "EGGETARIAN", label: "Eggetarian" },
  { value: "NON_VEG", label: "Non-Veg" },
];

const SORT_OPTIONS: { value: MealSortOption; label: string }[] = [
  { value: "MOST_LOGGED", label: "Most Logged" },
  { value: "NEWEST", label: "Newest First" },
  { value: "PROTEIN_DESC", label: "Protein: High → Low" },
  { value: "CALORIES_DESC", label: "Calories: High → Low" },
  { value: "COST_ASC", label: "Cost: Low → High (₹)" },
  { value: "COST_DESC", label: "Cost: High → Low (₹)" },
];

export const MealFiltersBar: React.FC<MealFiltersBarProps> = ({
  filters,
  totalCount,
  filteredCount,
  onChange,
}) => {
  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.mealType !== "ALL" ||
    filters.dietaryType !== "ALL";

  const clearFilters = () => {
    onChange({
      ...filters,
      search: "",
      mealType: "ALL",
      dietaryType: "ALL",
    });
  };

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search meal combos or ingredients (e.g. oats, paneer, dal)..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, search: "" })}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Sort + count */}
        <div className="flex items-center justify-between gap-3 lg:justify-end">
          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Showing {filteredCount} of {totalCount}
          </span>
          <select
            value={filters.sortBy}
            onChange={(e) =>
              onChange({
                ...filters,
                sortBy: e.target.value as MealSortOption,
              })
            }
            aria-label="Sort meal templates"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-200"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {MEAL_TYPE_OPTIONS.map((opt) => {
            const active = filters.mealType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...filters, mealType: opt.value })}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#0D111A] dark:text-slate-300 dark:hover:bg-white/[0.06]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {DIETARY_OPTIONS.map((opt) => {
            const active = filters.dietaryType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...filters, dietaryType: opt.value })}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-cyan-500/20 text-cyan-400 ring-1 ring-cyan-500/40"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#0D111A] dark:text-slate-400 dark:hover:bg-white/[0.06]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-1 inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
};