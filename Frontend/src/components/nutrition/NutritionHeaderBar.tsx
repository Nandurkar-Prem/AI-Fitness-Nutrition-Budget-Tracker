import { CalendarDays, ChevronLeft, ChevronRight, Target } from "lucide-react";

import { toLocalDateKey } from "../../services/nutrition.service";
import type {
  DietaryType,
  FitnessGoal,
  UserNutritionProfile,
} from "../types/nutrition.types";

interface NutritionHeaderBarProps {
  selectedDate: string;
  onDateChange: (nextDate: string) => void;
  profile: UserNutritionProfile;
}

const GOAL_LABELS: Record<FitnessGoal, string> = {
  FAT_LOSS: "Fat Loss",
  MUSCLE_GAIN: "Muscle Gain",
  MAINTENANCE: "Maintenance",
  RECOMPOSITION: "Recomp",
};

const DIET_LABELS: Record<DietaryType, string> = {
  VEG: "Veg",
  NON_VEG: "Non-Veg",
  VEGAN: "Vegan",
  EGGETARIAN: "Eggetarian",
};

const parseDateKey = (dateKey: string): Date => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const shiftDateKey = (dateKey: string, deltaDays: number): string => {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + deltaDays);
  return toLocalDateKey(date);
};

export default function NutritionHeaderBar({
  selectedDate,
  onDateChange,
  profile,
}: NutritionHeaderBarProps) {
  const todayKey = toLocalDateKey();
  const isToday = selectedDate === todayKey;

  const formattedDate = parseDateKey(selectedDate).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
  });

  const dateLabel = isToday ? `Today, ${formattedDate}` : formattedDate;

  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      {/* Left: Title & Subtitle */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          Nutrition Workbench
        </h1>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
          Log and compose meals, adjust portions, and track macro impacts
        </p>
      </div>

      {/* Right: Date Switcher + Active Profile Goal Pill */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Date Switcher */}
        <div className="inline-flex items-center rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs dark:border-white/[0.08] dark:bg-[#111622]">
          <button
            type="button"
            onClick={() => onDateChange(shiftDateKey(selectedDate, -1))}
            aria-label="Previous day"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={() => onDateChange(todayKey)}
            title={isToday ? "Viewing today" : "Jump back to today"}
            className="inline-flex min-w-[132px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-white/[0.05]"
          >
            <CalendarDays
              size={14}
              className="text-emerald-600 dark:text-emerald-400"
            />
            <span className="tabular-nums">{dateLabel}</span>
          </button>

          <button
            type="button"
            disabled={isToday}
            onClick={() => onDateChange(shiftDateKey(selectedDate, 1))}
            aria-label="Next day"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-30 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Active Profile Goal Badge */}
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-3 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
          <Target size={14} className="shrink-0" />
          <span className="tabular-nums">
            {GOAL_LABELS[profile.fitnessGoal]} •{" "}
            {DIET_LABELS[profile.dietaryPreference]} •{" "}
            {profile.targets.calories.toLocaleString("en-IN")} kcal
          </span>
        </div>
      </div>
    </header>
  );
}