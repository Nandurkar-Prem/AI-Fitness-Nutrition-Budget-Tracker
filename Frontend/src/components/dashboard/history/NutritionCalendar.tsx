
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface NutritionCalendarProps {
  selectedDate: string;
  onDateSelect: (date: string) => void;
}

const toDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Subtract calendar months without allowing dates such as
// December 31 minus two months to overflow into another month.
const subtractMonths = (date: Date, months: number): Date => {
  const targetMonth = date.getMonth() - months;
  const lastDay = new Date(
    date.getFullYear(),
    targetMonth + 1,
    0
  ).getDate();

  return new Date(
    date.getFullYear(),
    targetMonth,
    Math.min(date.getDate(), lastDay)
  );
};

const formatDate = (date: Date): string =>
  date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function NutritionCalendar({
  selectedDate,
  onDateSelect,
}: NutritionCalendarProps) {
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);

  const minimumDate = useMemo(
    () => subtractMonths(today, 2),
    [today]
  );

  const minimumDateKey = toDateKey(minimumDate);

  const [displayedMonth, setDisplayedMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Convert Sunday-first JavaScript weekdays to Monday-first.
  const startingOffset = (firstDay + 6) % 7;

  const calendarDays = [
    ...Array.from({ length: startingOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const canGoPrevious =
    new Date(year, month, 1) >
    new Date(
      minimumDate.getFullYear(),
      minimumDate.getMonth(),
      1
    );

  const canGoNext =
    new Date(year, month + 1, 1) <=
    new Date(today.getFullYear(), today.getMonth(), 1);

  const changeMonth = (direction: number) => {
    setDisplayedMonth(
      new Date(year, month + direction, 1)
    );
  };

  const handleDateSelect = (day: number) => {
    const date = new Date(year, month, day);
    const dateKey = toDateKey(date);

    if (dateKey < minimumDateKey || dateKey > todayKey) {
      return;
    }

    onDateSelect(dateKey);
  };

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Nutrition History
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Review your daily progress
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            disabled={!canGoPrevious}
            aria-label="Previous month"
            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            disabled={!canGoNext}
            aria-label="Next month"
            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <h3 className="mb-4 text-center font-semibold text-gray-800">
        {displayedMonth.toLocaleDateString("en-IN", {
          month: "long",
          year: "numeric",
        })}
      </h3>

      <div className="grid grid-cols-7 gap-1 text-center">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
          (day) => (
            <div
              key={day}
              className="py-2 text-xs font-medium text-gray-400"
            >
              {day}
            </div>
          )
        )}

        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} />;
          }

          const dateKey = toDateKey(new Date(year, month, day));
          const isSelected = dateKey === selectedDate;
          const isToday = dateKey === todayKey;
          const isDisabled =
            dateKey < minimumDateKey || dateKey > todayKey;

          return (
            <button
              key={dateKey}
              type="button"
              disabled={isDisabled}
              onClick={() => handleDateSelect(day)}
              aria-label={formatDate(new Date(year, month, day))}
              aria-pressed={isSelected}
              className={`relative mx-auto flex h-10 w-10 items-center justify-center rounded-xl text-sm transition
                ${
                  isSelected
                    ? "bg-emerald-600 font-semibold text-white shadow-sm"
                    : isToday
                      ? "border border-emerald-500 font-semibold text-emerald-700"
                      : "text-gray-700 hover:bg-emerald-50"
                }
                ${
                  isDisabled
                    ? "cursor-not-allowed text-gray-300 hover:bg-transparent"
                    : ""
                }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-5 border-t border-gray-100 pt-4">
        <p className="text-xs text-gray-500">
          Selected date
        </p>
        <p className="mt-1 text-sm font-semibold text-gray-800">
          {selectedDate
            ? formatDate(
                new Date(
                  Number(selectedDate.slice(0, 4)),
                  Number(selectedDate.slice(5, 7)) - 1,
                  Number(selectedDate.slice(8, 10))
                )
              )
            : "No date selected"}
        </p>
        <p className="mt-2 text-xs text-gray-400">
          You can view today and the previous two calendar months.
        </p>
      </div>
    </section>
  );
}
