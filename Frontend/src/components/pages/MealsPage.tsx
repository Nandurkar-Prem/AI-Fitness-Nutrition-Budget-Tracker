import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Copy,
  Flame,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";

import {
  useCreateMeal,
  useDeleteMeal,
  useMealsByDate,
  useMealsByDateRange,
} from "../../hooks/useMeals";
import {
  formatMealTime,
  getCurrentLocalTime,
  toLocalDateKey,
} from "../../services/nutrition.service";
import { UNIT_LABELS } from "../types/food.types";
import {
  MEAL_TYPES,
  MEAL_TYPE_LABELS,
  type MealResponse,
  type MealType,
} from "../types/meal.types";

type DateRangePreset = 7 | 14 | 30;
type SortOption = "NEWEST" | "CALORIES_DESC" | "PROTEIN_DESC";

const getDateOffset = (deltaDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + deltaDays);
  return toLocalDateKey(d);
};

const formatDisplayDate = (dateKey: string): string => {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return dateKey;
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error && typeof error === "object" && "message" in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return fallback;
};

const MEAL_BADGE_STYLES: Record<MealType, string> = {
  BREAKFAST:
    "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300",
  LUNCH:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  DINNER:
    "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  SNACK:
    "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
};

export const MealsPage: React.FC = () => {
  const navigate = useNavigate();

  const today = useMemo(() => toLocalDateKey(), []);
  const yesterday = useMemo(() => getDateOffset(-1), []);

  const [rangeDays, setRangeDays] = useState<DateRangePreset>(7);
  const [mealTypeFilter, setMealTypeFilter] = useState<MealType | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("NEWEST");

  const [copyingMealId, setCopyingMealId] = useState<number | null>(null);
  const [copiedMealId, setCopiedMealId] = useState<number | null>(null);
  const [deletingMealId, setDeletingMealId] = useState<number | null>(null);

  const startDate = useMemo(
    () => getDateOffset(-(rangeDays - 1)),
    [rangeDays]
  );

  const {
    data: rangeMeals = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useMealsByDateRange(startDate, today);

  const { data: yesterdayMeals = [], isLoading: isLoadingYesterday } =
    useMealsByDate(yesterday);

  const { data: todayMeals = [] } = useMealsByDate(today);

  const createMeal = useCreateMeal();
  const deleteMeal = useDeleteMeal();

  const kpis = useMemo(() => {
    const totalMeals = rangeMeals.length;
    const uniqueDays = new Set(rangeMeals.map((m) => m.mealDate)).size || 1;
    const totalCalories = rangeMeals.reduce(
      (sum, m) => sum + Number(m.nutrition?.totalCalories ?? 0),
      0
    );
    const totalProtein = rangeMeals.reduce(
      (sum, m) => sum + Number(m.nutrition?.totalProtein ?? 0),
      0
    );

    return {
      totalMeals,
      todayCount: todayMeals.length,
      avgDailyCalories: Math.round(totalCalories / uniqueDays),
      avgDailyProtein: Math.round((totalProtein / uniqueDays) * 10) / 10,
    };
  }, [rangeMeals, todayMeals]);

  const filteredMeals = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = rangeMeals.filter((meal) => {
      if (mealTypeFilter !== "ALL" && meal.mealType !== mealTypeFilter) {
        return false;
      }
      if (q) {
        const matchesType = MEAL_TYPE_LABELS[meal.mealType]
          .toLowerCase()
          .includes(q);
        const matchesNotes = (meal.notes ?? "").toLowerCase().includes(q);
        const matchesItem = (meal.mealItems ?? []).some((item) =>
          item.foodName.toLowerCase().includes(q)
        );
        if (!matchesType && !matchesNotes && !matchesItem) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "CALORIES_DESC":
          return (
            Number(b.nutrition?.totalCalories ?? 0) -
            Number(a.nutrition?.totalCalories ?? 0)
          );
        case "PROTEIN_DESC":
          return (
            Number(b.nutrition?.totalProtein ?? 0) -
            Number(a.nutrition?.totalProtein ?? 0)
          );
        case "NEWEST":
        default: {
          const dateDiff = b.mealDate.localeCompare(a.mealDate);
          if (dateDiff !== 0) return dateDiff;
          return (b.mealTime ?? "").localeCompare(a.mealTime ?? "");
        }
      }
    });
  }, [rangeMeals, mealTypeFilter, search, sortBy]);

  const handleLogMealToToday = async (meal: MealResponse) => {
    if (!meal.mealItems || meal.mealItems.length === 0) {
      toast.error("This meal has no food items to copy.");
      return;
    }

    setCopyingMealId(meal.id);
    try {
      await createMeal.mutateAsync({
        mealType: meal.mealType,
        mealDate: today,
        mealTime: getCurrentLocalTime(),
        notes: meal.notes ?? undefined,
        mealItems: meal.mealItems.map((item) => ({
          foodId: item.foodId,
          quantity: Number(item.quantity),
          quantityUnit: item.quantityUnit,
        })),
      });

      setCopiedMealId(meal.id);
      toast.success(
        `Logged ${MEAL_TYPE_LABELS[meal.mealType]} to today's diary`
      );
      window.setTimeout(() => {
        setCopiedMealId((prev) => (prev === meal.id ? null : prev));
      }, 1800);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to log meal to today"));
    } finally {
      setCopyingMealId(null);
    }
  };

  const handleDeleteMeal = async (meal: MealResponse) => {
    const confirmed = window.confirm(
      `Delete ${MEAL_TYPE_LABELS[meal.mealType]} from ${formatDisplayDate(meal.mealDate)}?`
    );
    if (!confirmed) return;

    setDeletingMealId(meal.id);
    try {
      await deleteMeal.mutateAsync(meal.id);
      toast.success("Meal deleted");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete meal"));
    } finally {
      setDeletingMealId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Meal History &amp; Quick Re-Log
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Review past meals, track daily consistency, and 1-click copy any
            meal to today
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/nutrition")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          Log New Meal
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Logged ({rangeDays}d)
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {kpis.totalMeals}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Today&apos;s Meals
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {kpis.todayCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Avg. Daily Energy
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {kpis.avgDailyCalories.toLocaleString("en-IN")}{" "}
            <span className="text-xs font-normal text-slate-400">kcal</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Avg. Daily Protein
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
            {kpis.avgDailyProtein}{" "}
            <span className="text-xs font-normal text-slate-400">g</span>
          </p>
        </div>
      </div>

      {/* Quick Copy from Yesterday */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Copy className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Quick Copy from Yesterday
            </h2>
            <span className="text-xs text-slate-400">
              ({formatDisplayDate(yesterday)})
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {isLoadingYesterday ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Checking yesterday&apos;s meals...
            </span>
          ) : yesterdayMeals.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No meals logged yesterday to copy.
            </p>
          ) : (
            yesterdayMeals.map((meal) => {
              const isBusy = copyingMealId === meal.id;
              const isDone = copiedMealId === meal.id;

              return (
                <button
                  key={meal.id}
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleLogMealToToday(meal)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-emerald-500/40 hover:bg-emerald-50/50 disabled:opacity-50 dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-200 dark:hover:border-emerald-500/40"
                >
                  {isBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-500" />
                  ) : isDone ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-emerald-500" />
                  )}
                  <span className="font-semibold">
                    {MEAL_TYPE_LABELS[meal.mealType]}
                  </span>
                  <span className="tabular-nums text-slate-400">
                    {Math.round(Number(meal.nutrition?.totalCalories ?? 0))} kcal
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center dark:border-white/[0.08] dark:bg-[#111622]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by food item, meal type, or notes..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
          />
        </div>

        {/* Date Range Pills */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-50 p-1 dark:bg-[#0D111A]">
          {([7, 14, 30] as DateRangePreset[]).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setRangeDays(days)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                rangeDays === days
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Last {days}d
            </button>
          ))}
        </div>

        {/* Meal Type Filter */}
        <select
          value={mealTypeFilter}
          onChange={(e) =>
            setMealTypeFilter(e.target.value as MealType | "ALL")
          }
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-200"
        >
          <option value="ALL">All Meal Types</option>
          {MEAL_TYPES.map((t) => (
            <option key={t} value={t}>
              {MEAL_TYPE_LABELS[t]}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-slate-200"
        >
          <option value="NEWEST">Newest First</option>
          <option value="CALORIES_DESC">Highest Calories</option>
          <option value="PROTEIN_DESC">Highest Protein</option>
        </select>
      </div>

      {/* Meal History Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 dark:border-white/[0.08] dark:bg-[#111622]">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white py-12 text-center dark:border-rose-500/25 dark:bg-[#111622]">
          <AlertCircle className="h-7 w-7 text-rose-500" />
          <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
            Could not load meal history
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {getErrorMessage(error, "Check your Spring Boot server and retry.")}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : filteredMeals.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center dark:border-white/10 dark:bg-[#111622]">
          <UtensilsCrossed className="h-8 w-8 text-slate-400" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            No meals found in this range
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            Log a meal in your Nutrition Workbench or widen the date range.
          </p>
          <button
            type="button"
            onClick={() => navigate("/nutrition")}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" />
            Open Nutrition Workbench
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredMeals.map((meal) => {
            const isCopying = copyingMealId === meal.id;
            const isCopied = copiedMealId === meal.id;
            const isDeleting = deletingMealId === meal.id;

            return (
              <div
                key={meal.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#111622] dark:hover:border-white/[0.15]"
              >
                <div>
                  {/* Card Top Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${MEAL_BADGE_STYLES[meal.mealType]}`}
                      >
                        {MEAL_TYPE_LABELS[meal.mealType]}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDisplayDate(meal.mealDate)}
                      </span>
                    </div>

                    {meal.mealTime && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="h-3 w-3" />
                        {formatMealTime(meal.mealTime)}
                      </span>
                    )}
                  </div>

                  {/* Macro Summary Strip */}
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs tabular-nums dark:bg-[#0D111A]">
                    <span className="inline-flex items-center gap-1 font-bold text-slate-900 dark:text-white">
                      <Flame className="h-3.5 w-3.5 text-emerald-500" />
                      {Math.round(Number(meal.nutrition?.totalCalories ?? 0))}{" "}
                      kcal
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      <strong className="text-cyan-600 dark:text-cyan-400">
                        {Number(meal.nutrition?.totalProtein ?? 0).toFixed(1)}g P
                      </strong>{" "}
                      •{" "}
                      {Number(meal.nutrition?.totalCarbohydrates ?? 0).toFixed(1)}
                      g C • {Number(meal.nutrition?.totalFats ?? 0).toFixed(1)}g
                      F
                    </span>
                  </div>

                  {/* Food Items List */}
                  <ul className="mt-3 space-y-1.5">
                    {(meal.mealItems ?? []).map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="truncate pr-2 font-medium text-slate-700 dark:text-slate-200">
                          {item.foodName}
                        </span>
                        <span className="shrink-0 tabular-nums text-slate-500 dark:text-slate-400">
                          {Number(item.quantity)}{" "}
                          {UNIT_LABELS[item.quantityUnit] ?? item.quantityUnit} •{" "}
                          {Math.round(Number(item.calories))} kcal
                        </span>
                      </li>
                    ))}
                  </ul>

                  {meal.notes && (
                    <p className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-1.5 text-[11px] text-slate-500 dark:border-white/[0.05] dark:bg-white/[0.02] dark:text-slate-400">
                      {meal.notes}
                    </p>
                  )}
                </div>

                {/* Card Actions */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
                  <button
                    type="button"
                    disabled={isCopying}
                    onClick={() => handleLogMealToToday(meal)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                  >
                    {isCopying ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isCopied ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {isCopied ? "Logged to Today" : "Log Again Today"}
                  </button>

                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => handleDeleteMeal(meal)}
                    aria-label="Delete meal"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:border-white/[0.08] dark:hover:border-rose-500/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MealsPage;