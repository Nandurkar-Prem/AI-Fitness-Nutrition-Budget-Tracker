import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Clock,
  Dumbbell,
  Flame,
  Loader2,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";

import { useAuth } from "../../context/auth-context";
import {
  useCreateWorkout,
  useDeleteWorkout,
  useUpdateWorkout,
  useWorkoutsByDateRange,
} from "../../hooks/useWorkouts";
import { toLocalDateKey } from "../../services/nutrition.service";
import type {
  UpsertWorkoutRequest,
  WorkoutResponse,
} from "../types/workout.types";
import { ExerciseLibraryPanel } from "../workouts/ExerciseLibraryPanel";
import { WorkoutDetailPanel } from "../workouts/WorkoutDetailPanel";
import { WorkoutSessionModal } from "../workouts/WorkoutSessionModal";

type ActiveTab = "MY_WORKOUTS" | "EXERCISE_LIBRARY";
type RangePreset = 7 | 14 | 30 | 90;

const getDateOffset = (deltaDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + deltaDays);
  return toLocalDateKey(d);
};

const formatDisplayDate = (dateKey: string): string => {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return dateKey;
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

const countWorkoutSets = (workout: WorkoutResponse): number =>
  (workout.workoutExercises ?? []).reduce(
    (sum, we) => sum + (we.sets?.length ?? 0),
    0
  );

const computeWorkoutVolume = (workout: WorkoutResponse): number => {
  let volume = 0;
  for (const we of workout.workoutExercises ?? []) {
    for (const s of we.sets ?? []) {
      if (s.repetitions && s.weight) {
        volume += Number(s.repetitions) * Number(s.weight);
      }
    }
  }
  return volume;
};

export const WorkoutsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const today = useMemo(() => toLocalDateKey(), []);
  const [activeTab, setActiveTab] = useState<ActiveTab>("MY_WORKOUTS");
  const [rangeDays, setRangeDays] = useState<RangePreset>(30);
  const [search, setSearch] = useState("");
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<number | null>(
    null
  );

  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<WorkoutResponse | null>(
    null
  );
  const [deletingWorkoutId, setDeletingWorkoutId] = useState<number | null>(
    null
  );

  const startDate = useMemo(
    () => getDateOffset(-(rangeDays - 1)),
    [rangeDays]
  );

  const {
    data: workouts = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useWorkoutsByDateRange(startDate, today);

  const createWorkout = useCreateWorkout();
  const updateWorkout = useUpdateWorkout();
  const deleteWorkout = useDeleteWorkout();

  const sortedWorkouts = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = q
      ? workouts.filter((w) => {
          const matchesDate = w.workoutDate.toLowerCase().includes(q);
          const matchesNotes = (w.notes ?? "").toLowerCase().includes(q);
          const matchesExercise = (w.workoutExercises ?? []).some((we) =>
            we.exercise.name.toLowerCase().includes(q)
          );
          return matchesDate || matchesNotes || matchesExercise;
        })
      : workouts;

    return [...filtered].sort((a, b) => {
      const dateDiff = b.workoutDate.localeCompare(a.workoutDate);
      if (dateDiff !== 0) return dateDiff;
      return (b.startTime ?? "").localeCompare(a.startTime ?? "");
    });
  }, [workouts, search]);

  const activeWorkout = useMemo<WorkoutResponse | null>(() => {
    if (sortedWorkouts.length === 0) return null;
    if (selectedWorkoutId !== null) {
      const match = sortedWorkouts.find((w) => w.id === selectedWorkoutId);
      if (match) return match;
    }
    return sortedWorkouts[0];
  }, [sortedWorkouts, selectedWorkoutId]);

  const kpis = useMemo(() => {
    let totalMinutes = 0;
    let totalSets = 0;
    let totalVolumeKg = 0;

    for (const w of workouts) {
      totalMinutes += Number(w.durationMinutes ?? 0);
      totalSets += countWorkoutSets(w);
      totalVolumeKg += computeWorkoutVolume(w);
    }

    return {
      sessions: workouts.length,
      totalMinutes,
      totalSets,
      totalVolumeKg: Math.round(totalVolumeKg),
    };
  }, [workouts]);

  const openCreateModal = () => {
    setEditingWorkout(null);
    setIsSessionModalOpen(true);
  };

  const openEditModal = (workout: WorkoutResponse) => {
    setEditingWorkout(workout);
    setIsSessionModalOpen(true);
  };

  const closeSessionModal = () => {
    setIsSessionModalOpen(false);
    setEditingWorkout(null);
  };

  const handleSessionSubmit = async (
    payload: UpsertWorkoutRequest,
    editingId?: number
  ) => {
    try {
      if (editingId !== undefined) {
        await updateWorkout.mutateAsync({ workoutId: editingId, payload });
      } else {
        const created = await createWorkout.mutateAsync(payload);
        setSelectedWorkoutId(created.id);
        setActiveTab("MY_WORKOUTS");
      }
      closeSessionModal();
    } catch {
      // Error toast handled in useWorkouts
    }
  };

  const handleDeleteWorkout = async (workout: WorkoutResponse) => {
    const confirmed = window.confirm(
      `Delete workout session from ${formatDisplayDate(workout.workoutDate)}? All exercises and sets inside it will be permanently removed.`
    );
    if (!confirmed) return;

    setDeletingWorkoutId(workout.id);
    try {
      await deleteWorkout.mutateAsync(workout.id);
      if (selectedWorkoutId === workout.id) {
        setSelectedWorkoutId(null);
      }
    } finally {
      setDeletingWorkoutId(null);
    }
  };

  const isSubmittingSession =
    createWorkout.isPending || updateWorkout.isPending;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Workouts &amp; Exercise Library
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Log personal training sessions, track sets and volume, and browse
            active exercises
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          New Workout
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={() => setActiveTab("MY_WORKOUTS")}
          className={`inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
            activeTab === "MY_WORKOUTS"
              ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Dumbbell className="h-4 w-4" />
          My Workouts
          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] tabular-nums text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
            {workouts.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("EXERCISE_LIBRARY")}
          className={`inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
            activeTab === "EXERCISE_LIBRARY"
              ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Exercise Library
        </button>
      </div>

      {/* TAB 1: MY WORKOUTS (USER & ADMIN — strictly own sessions) */}
      {activeTab === "MY_WORKOUTS" ? (
        <div className="space-y-5">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sessions ({rangeDays}d)
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {kpis.sessions}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Time
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {kpis.totalMinutes.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-normal text-slate-400">min</span>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sets Logged
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {kpis.totalSets}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111622]">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Volume
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
                {kpis.totalVolumeKg.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-normal text-slate-400">kg</span>
              </p>
            </div>
          </div>

          {/* Filters Toolbar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#111622]">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search workouts by exercise name, notes, or date..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              />
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-slate-50 p-1 dark:bg-[#0D111A]">
              {([7, 14, 30, 90] as RangePreset[]).map((days) => (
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
                  {days}d
                </button>
              ))}
            </div>
          </div>

          {/* Master-Detail Content */}
          {isLoading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 dark:border-white/[0.08] dark:bg-[#111622]">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white py-12 text-center dark:border-rose-500/25 dark:bg-[#111622]">
              <AlertCircle className="h-7 w-7 text-rose-500" />
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                Could not load your workouts
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {error instanceof Error
                  ? error.message
                  : "Check your Spring Boot server and try again."}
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
          ) : sortedWorkouts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center dark:border-white/10 dark:bg-[#111622]">
              <Flame className="h-8 w-8 text-slate-400" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                No workouts logged in the last {rangeDays} days
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                Start a new workout session to log exercises, sets, weights, and
                reps.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Plus className="h-4 w-4" />
                Log First Workout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
              {/* Left: Sessions List */}
              <div className="space-y-2.5 xl:col-span-4">
                {sortedWorkouts.map((workout) => {
                  const isSelected = activeWorkout?.id === workout.id;
                  const exCount = workout.workoutExercises?.length ?? 0;
                  const setsCount = countWorkoutSets(workout);

                  return (
                    <button
                      key={workout.id}
                      type="button"
                      onClick={() => setSelectedWorkoutId(workout.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-50/40 shadow-xs dark:border-emerald-500/60 dark:bg-emerald-500/[0.07]"
                          : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#111622] dark:hover:border-white/[0.15]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                          <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                          {formatDisplayDate(workout.workoutDate)}
                        </span>

                        {workout.durationMinutes != null && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                            <Clock className="h-3 w-3" />
                            {workout.durationMinutes}m
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="tabular-nums">
                          {exCount} {exCount === 1 ? "exercise" : "exercises"}
                        </span>
                        <span>•</span>
                        <span className="tabular-nums">
                          {setsCount} {setsCount === 1 ? "set" : "sets"}
                        </span>
                      </div>

                      {workout.notes && (
                        <p className="mt-1.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                          {workout.notes}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Right: Selected Workout Detail & Set Logger */}
              <div className="xl:col-span-8">
                {activeWorkout && (
                  <WorkoutDetailPanel
                    workout={activeWorkout}
                    isDeletingWorkout={deletingWorkoutId === activeWorkout.id}
                    onEditWorkout={openEditModal}
                    onDeleteWorkout={handleDeleteWorkout}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: EXERCISE LIBRARY (USER browses active; ADMIN manages catalog) */
        <ExerciseLibraryPanel isAdmin={isAdmin} />
      )}

      {/* Create / Edit Workout Session Modal */}
      <WorkoutSessionModal
        isOpen={isSessionModalOpen}
        editingWorkout={editingWorkout}
        defaultDate={today}
        isSubmitting={isSubmittingSession}
        onClose={closeSessionModal}
        onSubmit={handleSessionSubmit}
      />
    </div>
  );
};

export default WorkoutsPage;