import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";

import type { DailyNutritionRecord } from "../../types/dashboard.types";

interface NutritionCalendarProps {
  selectedDate: string;
  onDateSelect: (date: string) => void;
  // Optional: pass your daily records map to render glowing status dots + macro summary
  records?: Record<string, DailyNutritionRecord>;
}

const toDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const subtractMonths = (date: Date, months: number): Date => {
  const targetMonth = date.getMonth() - months;
  const lastDay = new Date(date.getFullYear(), targetMonth + 1, 0).getDate();

  return new Date(
    date.getFullYear(),
    targetMonth,
    Math.min(date.getDate(), lastDay)
  );
};

const formatDisplayDate = (dateKey: string): string => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getDayStatus = (record?: DailyNutritionRecord) => {
  if (!record) return null;
  const diff = record.consumedCalories - record.dailyTargetCalories;
  if (diff > 60) return "surplus";
  if (diff < -60) return "deficit";
  return "on-target";
};

export default function NutritionCalendar({
  selectedDate,
  onDateSelect,
  records,
}: NutritionCalendarProps) {
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);

  const minimumDate = useMemo(() => subtractMonths(today, 2), [today]);
  const minimumDateKey = toDateKey(minimumDate);

  const [displayedMonth, setDisplayedMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Monday-first offset
  const startingOffset = (firstDay + 6) % 7;

  const calendarDays = [
    ...Array.from({ length: startingOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const canGoPrevious =
    new Date(year, month, 1) >
    new Date(minimumDate.getFullYear(), minimumDate.getMonth(), 1);

  const canGoNext =
    new Date(year, month + 1, 1) <=
    new Date(today.getFullYear(), today.getMonth(), 1);

  const changeMonth = (direction: number) => {
    setDisplayedMonth(new Date(year, month + direction, 1));
  };

  const handleDateSelect = (day: number) => {
    const dateKey = toDateKey(new Date(year, month, day));
    if (dateKey < minimumDateKey || dateKey > todayKey) return;
    onDateSelect(dateKey);
  };

  const selectedRecord = records?.[selectedDate];
  const selectedDiff = selectedRecord
    ? selectedRecord.consumedCalories - selectedRecord.dailyTargetCalories
    : 0;
  const selectedStatus = getDayStatus(selectedRecord);

  return (
    <section className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-colors duration-200 dark:border-white/[0.07] dark:bg-[#111622]/95 dark:shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
      <div>
        {/* Top Header + Month Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-white/[0.06]">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">
              Nutrition History
            </h2>
            <span
              title="You can view today and the previous two calendar months"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-100/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-400"
            >
              <Clock className="h-2.5 w-2.5 text-emerald-600 dark:text-emerald-400" />
              Last 2 Months
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              disabled={!canGoPrevious}
              aria-label="Previous month"
              className="rounded-lg border border-slate-200/80 p-1.5 text-slate-600 transition hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-30 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.06]"
            >
              <ChevronLeft size={15} />
            </button>

            <span className="min-w-[108px] text-center text-xs font-semibold text-slate-800 dark:text-slate-200">
              {displayedMonth.toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric",
              })}
            </span>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              disabled={!canGoNext}
              aria-label="Next month"
              className="rounded-lg border border-slate-200/80 p-1.5 text-slate-600 transition hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-30 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.06]"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* Day-of-Week Labels */}
        <div className="grid grid-cols-7 gap-1 pb-1.5 pt-3 text-center">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <span
              key={day}
              className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500"
            >
              {day}
            </span>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="h-9" />;
            }

            const dateKey = toDateKey(new Date(year, month, day));
            const isSelected = dateKey === selectedDate;
            const isToday = dateKey === todayKey;
            const isDisabled = dateKey < minimumDateKey || dateKey > todayKey;
            const status = getDayStatus(records?.[dateKey]);

            let dotClass = "";
            if (status === "on-target") {
              dotClass = "bg-cyan-500 dark:bg-cyan-400";
            } else if (status === "deficit") {
              dotClass = "bg-emerald-500 dark:bg-emerald-400";
            } else if (status === "surplus") {
              dotClass = "bg-amber-500 dark:bg-amber-400";
            }

            return (
              <button
                key={dateKey}
                type="button"
                disabled={isDisabled}
                onClick={() => handleDateSelect(day)}
                aria-label={formatDisplayDate(dateKey)}
                aria-pressed={isSelected}
                className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-xs font-medium tabular-nums transition-all ${
                  isDisabled
                    ? "cursor-not-allowed text-slate-300 dark:text-slate-700"
                    : isSelected
                      ? "bg-emerald-600 font-semibold text-white shadow-sm shadow-emerald-600/30 ring-1 ring-emerald-400/50 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-400/60"
                      : isToday
                        ? "bg-emerald-50 font-semibold text-emerald-700 ring-1 ring-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30"
                        : "text-slate-700 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-white/[0.06]"
                }`}
              >
                <span className="leading-none">{day}</span>
                {!isDisabled && dotClass && (
                  <span
                    className={`mt-1 h-1 w-1 rounded-full ${
                      isSelected ? "bg-white dark:bg-emerald-300" : dotClass
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Status Dot Legend */}
        <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[10px] text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
              On Target
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Deficit
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Surplus
            </span>
          </div>
          <span className="text-slate-400 dark:text-slate-500">
            Click any day
          </span>
        </div>
      </div>

      {/* Selected Date Summary Panel */}
      <div className="mt-3.5 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Selected Date Log
            </span>
            <span className="text-xs font-semibold text-slate-900 dark:text-white">
              {selectedDate ? formatDisplayDate(selectedDate) : "No date selected"}
            </span>
          </div>

          {selectedRecord ? (
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                selectedStatus === "surplus"
                  ? "border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                  : selectedStatus === "deficit"
                    ? "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "border-cyan-200/80 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300"
              }`}
            >
              {selectedStatus === "surplus"
                ? `+${selectedDiff} kcal Surplus`
                : selectedStatus === "deficit"
                  ? `${Math.abs(selectedDiff)} kcal Deficit`
                  : "On Target"}
            </span>
          ) : (
            <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-400">
              Rest / Unlogged
            </span>
          )}
        </div>

        {selectedRecord ? (
          <>
            <div className="mb-2.5 flex items-baseline justify-between border-b border-slate-200/70 pb-2 tabular-nums dark:border-white/[0.07]">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Total Calories
              </span>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {selectedRecord.consumedCalories.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-normal text-slate-400">
                  / {selectedRecord.dailyTargetCalories.toLocaleString("en-IN")} kcal
                </span>
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center tabular-nums">
              <div className="rounded-lg border border-slate-200/70 bg-white px-1 py-1.5 dark:border-white/[0.06] dark:bg-[#0D111A]">
                <span className="block text-[10px] text-slate-400">Protein</span>
                <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                  {selectedRecord.macros.protein}g
                </span>
              </div>
              <div className="rounded-lg border border-slate-200/70 bg-white px-1 py-1.5 dark:border-white/[0.06] dark:bg-[#0D111A]">
                <span className="block text-[10px] text-slate-400">Carbs</span>
                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {selectedRecord.macros.carbohydrates}g
                </span>
              </div>
              <div className="rounded-lg border border-slate-200/70 bg-white px-1 py-1.5 dark:border-white/[0.06] dark:bg-[#0D111A]">
                <span className="block text-[10px] text-slate-400">Fats</span>
                <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {selectedRecord.macros.fats}g
                </span>
              </div>
              <div className="rounded-lg border border-slate-200/70 bg-white px-1 py-1.5 dark:border-white/[0.06] dark:bg-[#0D111A]">
                <span className="block text-[10px] text-slate-400">Fiber</span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {selectedRecord.macros.fiber}g
                </span>
              </div>
            </div>
          </>
        ) : (
          <p className="py-1.5 text-xs text-slate-500 dark:text-slate-400">
            No nutrition entries recorded for this date. Select any highlighted day to inspect macros.
          </p>
        )}
      </div>
    </section>
  );
}