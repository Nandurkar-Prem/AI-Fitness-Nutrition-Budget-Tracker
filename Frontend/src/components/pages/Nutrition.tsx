import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, RefreshCw } from "lucide-react";

import {
  useAddMealItem,
  useDailyNutrition,
  useDeleteMealItem,
  useUpdateMealItem,
} from "../../hooks/useNutrition";
import { toLocalDateKey } from "../../services/nutrition.service";
import EnergyMacroSplit from "../nutrition/EnergyMacroSplit";
import MacroTelemetryStrip from "../nutrition/MacroTelemetryStrip";
import MealLedger from "../nutrition/MealLedger";
import NutritionHeaderBar from "../nutrition/NutritionHeaderBar";
import QuickFoodComposer from "../nutrition/QuickFoodComposer";
import type { FoodResponse } from "../types/food.types";
import type { MealType } from "../types/nutrition.types";

interface NutritionNavState {
  prefillFood?: FoodResponse;
  quantity?: number;
}

export default function Nutrition() {
  const location = useLocation();
  const navigate = useNavigate();

  const [prefill] = useState<NutritionNavState | null>(
    () => (location.state as NutritionNavState | null) ?? null
  );

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    toLocalDateKey()
  );
  const [targetMealType, setTargetMealType] = useState<MealType>("BREAKFAST");
  const composerRef = useRef<HTMLDivElement>(null);

  // Clear router navigation state so refreshing doesn't re-apply old prefill
  useEffect(() => {
    if (location.state) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useDailyNutrition(selectedDate);

  const addItemMutation = useAddMealItem(selectedDate);
  const updateItemMutation = useUpdateMealItem(selectedDate);
  const deleteItemMutation = useDeleteMealItem(selectedDate);

  const isMutating =
    addItemMutation.isPending ||
    updateItemMutation.isPending ||
    deleteItemMutation.isPending;

  const handleSelectMealForComposer = (mealType: MealType) => {
    setTargetMealType(mealType);
    composerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] space-y-5 p-4 sm:p-6">
        <div className="h-12 w-72 animate-pulse rounded-xl bg-slate-200/80 dark:bg-white/[0.06]" />
        <div className="h-24 w-full animate-pulse rounded-2xl bg-slate-200/80 dark:bg-white/[0.06]" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="h-[520px] animate-pulse rounded-2xl bg-slate-200/80 lg:col-span-7 xl:col-span-8 dark:bg-white/[0.06]" />
          <div className="space-y-5 lg:col-span-5 xl:col-span-4">
            <div className="h-80 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-white/[0.06]" />
            <div className="h-64 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-white/[0.06]" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs dark:border-rose-500/25 dark:bg-[#111622]">
        <AlertTriangle
          size={28}
          className="text-rose-500 dark:text-rose-400"
        />
        <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
          Could not load Nutrition Workbench
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {error instanceof Error
            ? error.message
            : "Something went wrong while fetching your daily meals."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950"
        >
          <RefreshCw size={14} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 p-4 sm:p-6">
      <NutritionHeaderBar
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        profile={data.profile}
      />

      <MacroTelemetryStrip
        totals={data.totals}
        targets={data.profile.targets}
        isSyncing={isFetching || isMutating}
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <MealLedger
            meals={data.meals}
            isUpdating={isMutating}
            onSelectMealForComposer={handleSelectMealForComposer}
            onUpdateItem={(payload) => updateItemMutation.mutate(payload)}
            onDeleteItem={(mealId, itemId) =>
              deleteItemMutation.mutate({ mealId, itemId })
            }
          />
        </div>

        <div
          ref={composerRef}
          className="space-y-5 lg:sticky lg:top-28 lg:col-span-5 xl:col-span-4"
        >
          <QuickFoodComposer
            key={prefill?.prefillFood?.id ?? "default"}
            targetMealType={targetMealType}
            onTargetMealTypeChange={setTargetMealType}
            currentTotals={data.totals}
            targets={data.profile.targets}
            isSubmitting={addItemMutation.isPending}
            prefillFood={prefill?.prefillFood ?? null}
            prefillQuantity={prefill?.quantity ?? null}
            onAddMealItem={(mealType, payload) =>
              addItemMutation.mutate({ mealType, payload })
            }
          />

          <EnergyMacroSplit
            meals={data.meals}
            totals={data.totals}
            targets={data.profile.targets}
            fitnessGoal={data.profile.fitnessGoal}
          />
        </div>
      </div>
    </div>
  );
}