import React, { useMemo, useState } from "react";
import { Plus, ClipboardList, UtensilsCrossed, Loader2 } from "lucide-react";
import { MealKpiStrip } from "../meals/MealKpiStrip";
import { QuickCopyBar } from "../meals/QuickCopyBar";
import { MealFiltersBar } from "../meals/MealFiltersBar";
import { MealTemplateCard } from "../meals/MealTemplateCard";
import { MealTemplateModal } from "../meals/MealTemplateModal";
import { MealDetailDrawer } from "../meals/MealDetailDrawer";
import { TodayLogDrawer } from "../meals/TodayLogDrawer";
import {
  useCreateMealTemplate,
  useDeleteMealTemplate,
  useFoodCatalog,
  useLogMealTemplateToToday,
  useMealTemplates,
  useQuickCopyYesterdaySlot,
  useTodayMealLogs,
  useUpdateMealTemplate,
  useYesterdaySlots,
} from "../../hooks/useMeals";
import type {
  CreateMealTemplateRequest,
  MealFiltersState,
  MealTemplateResponse,
  MealType,
  YesterdayMealSlot,
} from "../types/meals";

const INITIAL_FILTERS: MealFiltersState = {
  search: "",
  mealType: "ALL",
  dietaryType: "ALL",
  sortBy: "MOST_LOGGED",
};

export const MealsPage: React.FC = () => {
  const [filters, setFilters] = useState<MealFiltersState>(INITIAL_FILTERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<MealTemplateResponse | null>(
    null
  );
  const [selectedMeal, setSelectedMeal] = useState<MealTemplateResponse | null>(
    null
  );
  const [isTodayLogOpen, setIsTodayLogOpen] = useState(false);

  const [loggingMealId, setLoggingMealId] = useState<number | null>(null);
  const [justLoggedMealId, setJustLoggedMealId] = useState<number | null>(null);
  const [copyingMealType, setCopyingMealType] = useState<MealType | null>(null);
  const [copiedMealType, setCopiedMealType] = useState<MealType | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const {
    data: meals = [],
    isLoading: isLoadingMeals,
    isError: isMealsError,
    error: mealsError,
  } = useMealTemplates();
  const { data: foodCatalog = [] } = useFoodCatalog();
  const { data: yesterdaySlots = [], isLoading: isLoadingSlots } =
    useYesterdaySlots();
  const { data: todayLogs = [] } = useTodayMealLogs();

  const createMutation = useCreateMealTemplate();
  const updateMutation = useUpdateMealTemplate();
  const deleteMutation = useDeleteMealTemplate();
  const logMutation = useLogMealTemplateToToday();
  const quickCopyMutation = useQuickCopyYesterdaySlot();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const filteredMeals = useMemo(() => {
    const q = filters.search.trim().toLowerCase();

    const list = meals.filter((meal) => {
      if (filters.mealType !== "ALL" && meal.mealType !== filters.mealType) {
        return false;
      }
      if (
        filters.dietaryType !== "ALL" &&
        meal.dietaryType !== filters.dietaryType
      ) {
        return false;
      }
      if (q) {
        const matchesName = meal.name.toLowerCase().includes(q);
        const matchesIngredient = meal.items.some((item) =>
          item.foodName.toLowerCase().includes(q)
        );
        if (!matchesName && !matchesIngredient) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (filters.sortBy) {
        case "NEWEST":
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        case "CALORIES_DESC":
          return b.totalCalories - a.totalCalories;
        case "PROTEIN_DESC":
          return b.totalProtein - a.totalProtein;
        case "COST_ASC":
          return a.totalCost - b.totalCost;
        case "COST_DESC":
          return b.totalCost - a.totalCost;
        case "MOST_LOGGED":
        default:
          return b.timesLogged - a.timesLogged;
      }
    });
  }, [meals, filters]);

  const openCreateModal = () => {
    setMutationError(null);
    setEditingMeal(null);
    setIsModalOpen(true);
  };

  const openUpdateModal = (meal: MealTemplateResponse) => {
    setMutationError(null);
    setSelectedMeal(null);
    setEditingMeal(meal);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setMutationError(null);
    setIsModalOpen(false);
    setEditingMeal(null);
  };

  const handleModalSubmit = async (
    payload: CreateMealTemplateRequest,
    editingId?: number
  ) => {
    setMutationError(null);
    try {
      if (editingId !== undefined) {
        const updated = await updateMutation.mutateAsync({
          id: editingId,
          payload,
        });
        setSelectedMeal((prev) => (prev?.id === updated.id ? updated : prev));
        showToast(`Updated "${updated.name}"`);
      } else {
        const created = await createMutation.mutateAsync(payload);
        showToast(`Created "${created.name}"`);
      }
      closeModal();
    } catch (err) {
      setMutationError(
        err instanceof Error ? err.message : "Failed to save meal template."
      );
    }
  };

  const handleDeleteMeal = async (meal: MealTemplateResponse) => {
    const confirmed = window.confirm(
      `Delete template "${meal.name}"? This won't remove past diary logs.`
    );
    if (!confirmed) return;

    try {
      await deleteMutation.mutateAsync(meal.id);
      if (selectedMeal?.id === meal.id) setSelectedMeal(null);
      showToast(`Deleted "${meal.name}"`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete template."
      );
    }
  };

  const handleLogToToday = async (meal: MealTemplateResponse) => {
    setLoggingMealId(meal.id);
    try {
      await logMutation.mutateAsync(meal);
      setJustLoggedMealId(meal.id);
      showToast(`Logged "${meal.name}" to today's diary`);
      window.setTimeout(() => {
        setJustLoggedMealId((prev) => (prev === meal.id ? null : prev));
      }, 1800);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to log meal.");
    } finally {
      setLoggingMealId(null);
    }
  };

  const handleQuickCopySlot = async (slot: YesterdayMealSlot) => {
    setCopyingMealType(slot.mealType);
    try {
      await quickCopyMutation.mutateAsync({ slot });
      setCopiedMealType(slot.mealType);
      showToast(`Copied yesterday's ${slot.mealType.toLowerCase()} to today`);
      window.setTimeout(() => {
        setCopiedMealType((prev) => (prev === slot.mealType ? null : prev));
      }, 1800);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to copy slot.");
    } finally {
      setCopyingMealType(null);
    }
  };

  const isSubmittingModal =
    createMutation.isPending || updateMutation.isPending;

  return (
    <>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Saved Meals &amp; Templates
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Reusable multi-item combos with live macros, ₹ cost tracking, and
              1-click logging
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsTodayLogOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500/40 dark:border-white/[0.08] dark:bg-[#111622] dark:text-slate-200"
            >
              <ClipboardList className="h-4 w-4 text-emerald-400" />
              Today&apos;s Logs
              <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[11px] tabular-nums text-emerald-400">
                {todayLogs.length}
              </span>
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              New Template
            </button>
          </div>
        </div>

        {/* Toast */}
        {toastMessage && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-400">
            {toastMessage}
          </div>
        )}

        {/* KPI Strip */}
        <MealKpiStrip meals={meals} todayLoggedCount={todayLogs.length} />

        {/* Quick Copy from Yesterday */}
        <QuickCopyBar
          slots={yesterdaySlots}
          isLoading={isLoadingSlots}
          copyingMealType={copyingMealType}
          copiedMealType={copiedMealType}
          onCopySlot={handleQuickCopySlot}
        />

        {/* Filters & Sort */}
        <MealFiltersBar
          filters={filters}
          totalCount={meals.length}
          filteredCount={filteredMeals.length}
          onChange={setFilters}
        />

        {/* Grid */}
        {isLoadingMeals ? (
          <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16 dark:border-white/[0.08] dark:bg-[#111622]">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
          </div>
        ) : isMealsError ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-400">
            {mealsError instanceof Error
              ? mealsError.message
              : "Could not load meal templates."}
          </div>
        ) : filteredMeals.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center dark:border-white/10 dark:bg-[#111622]">
            <UtensilsCrossed className="h-8 w-8 text-slate-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
              No matching meal templates
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Try clearing your filters or create a new reusable meal combo.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              Create Meal Template
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredMeals.map((meal) => (
              <MealTemplateCard
                key={meal.id}
                meal={meal}
                isLogging={loggingMealId === meal.id}
                justLogged={justLoggedMealId === meal.id}
                onInspect={setSelectedMeal}
                onUpdate={openUpdateModal}
                onDelete={handleDeleteMeal}
                onLogToToday={handleLogToToday}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create / Update Modal */}
      <MealTemplateModal
        isOpen={isModalOpen}
        editingMeal={editingMeal}
        foodCatalog={foodCatalog}
        isSubmitting={isSubmittingModal}
        errorMessage={mutationError}
        onClose={closeModal}
        onSubmit={handleModalSubmit}
      />

      {/* Detail Drawer */}
      <MealDetailDrawer
        meal={selectedMeal}
        isLogging={selectedMeal ? loggingMealId === selectedMeal.id : false}
        onClose={() => setSelectedMeal(null)}
        onEdit={openUpdateModal}
        onDelete={handleDeleteMeal}
        onLogToToday={handleLogToToday}
      />

      {/* Today's Bulk Log Drawer */}
      <TodayLogDrawer
        isOpen={isTodayLogOpen}
        entries={todayLogs}
        onClose={() => setIsTodayLogOpen(false)}
      />
    </>
  );
};

export default MealsPage;