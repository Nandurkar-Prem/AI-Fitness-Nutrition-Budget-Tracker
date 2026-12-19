import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  formatIsoDate,
  getDayOfWeekFromIsoDate,
  getTodayIsoDate,
} from "../data/workout.mock";
import type { MuscleGroup } from "../types/workout.types";
import { useWorkouts } from "../../hooks/useWorkouts";
import { WorkoutHeader } from "../workouts/WorkoutHeader";
import { WorkoutLogCard } from "../workouts/WorkoutLogCard";
import { AddExerciseCard } from "../workouts/AddExerciseCard";
import { WeeklyStreakCard } from "../workouts/WeeklyStreakCard";
import { WeeklyScheduleModal } from "../workouts/WeeklyScheduleModal";

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const base = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return getTodayIsoDate();
  base.setDate(base.getDate() + deltaDays);
  return formatIsoDate(base);
}

export function Workouts() {
  const todayDate = useMemo(() => getTodayIsoDate(), []);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | "ALL">("ALL");
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const selectedDate = searchParams.get("date") || todayDate;
  const activeDayOfWeek = useMemo(
    () => getDayOfWeekFromIsoDate(selectedDate),
    [selectedDate]
  );

  const setSelectedDate = (nextDate: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextDate === todayDate) {
      nextParams.delete("date");
    } else {
      nextParams.set("date", nextDate);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const {
    session,
    consistency,
    schedule,
    exerciseCatalog,
    metrics,
    isLoading,
    isError,
    isCatalogLoading,
    isSaving,
    isScheduleSaving,
    isApplyingSchedule,
    setRestDay,
    updateTitle,
    applySplitPreset,
    updateDuration,
    addExercise,
    removeExercise,
    addSet,
    updateSet,
    toggleFinishWorkout,
    saveScheduleDay,
    applyScheduleToDate,
  } = useWorkouts({
    date: selectedDate,
    search,
    muscleGroup,
  });

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <WorkoutHeader
        date={selectedDate}
        todayDate={todayDate}
        session={session}
        metrics={metrics}
        onPrevDate={() => setSelectedDate(shiftIsoDate(selectedDate, -1))}
        onNextDate={() => setSelectedDate(shiftIsoDate(selectedDate, 1))}
        onGoToday={() => setSelectedDate(todayDate)}
        onToggleRestDay={setRestDay}
        onUpdateDuration={updateDuration}
        onOpenSchedule={() => setIsScheduleOpen(true)}
      />

      {isError ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-700 dark:text-rose-300">
          Could not load your workout session. Check your API connection or switch back to mock mode.
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-[440px] animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#111622] lg:col-span-8" />
          <div className="space-y-6 lg:col-span-4">
            <div className="h-[340px] animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#111622]" />
            <div className="h-[190px] animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#111622]" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <WorkoutLogCard
              session={session}
              metrics={metrics}
              isSaving={isSaving}
              isApplyingSchedule={isApplyingSchedule}
              onUpdateTitle={updateTitle}
              onApplyPreset={(split) => applySplitPreset(split, true)}
              onApplySchedule={() => applyScheduleToDate(selectedDate)}
              onToggleRestDay={setRestDay}
              onRemoveExercise={removeExercise}
              onAddSet={addSet}
              onUpdateSet={updateSet}
              onToggleFinish={() => toggleFinishWorkout()}
            />
          </div>

          <div className="space-y-6 lg:col-span-4">
            <AddExerciseCard
              exercises={exerciseCatalog}
              search={search}
              muscleGroup={muscleGroup}
              isLoading={isCatalogLoading}
              onSearchChange={setSearch}
              onMuscleGroupChange={setMuscleGroup}
              onAddExercise={addExercise}
            />

            <WeeklyStreakCard
              consistency={consistency}
              onSelectDate={setSelectedDate}
            />
          </div>
        </div>
      )}

      <WeeklyScheduleModal
        isOpen={isScheduleOpen}
        selectedDate={selectedDate}
        activeDayOfWeek={activeDayOfWeek}
        schedule={schedule}
        exerciseCatalog={exerciseCatalog}
        isSaving={isScheduleSaving}
        onClose={() => setIsScheduleOpen(false)}
        onSaveDay={saveScheduleDay}
        onApplyToDate={applyScheduleToDate}
      />
    </div>
  );
}