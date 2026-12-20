import React, { useState } from "react";
import { Calendar, Clock, Loader2, X } from "lucide-react";

import { toLocalDateKey } from "../../services/nutrition.service";
import type {
  UpsertWorkoutRequest,
  WorkoutResponse,
} from "../types/workout.types";

interface WorkoutSessionModalProps {
  isOpen: boolean;
  editingWorkout: WorkoutResponse | null;
  defaultDate?: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (
    payload: UpsertWorkoutRequest,
    editingId?: number
  ) => Promise<void>;
}

const toTimeInputValue = (time: string | null | undefined): string => {
  if (!time) return "";
  // Backend LocalTime arrives as "HH:mm:ss" -> "<input type='time'>" expects "HH:mm"
  return time.slice(0, 5);
};

const toBackendLocalTime = (timeInput: string): string | null => {
  const trimmed = timeInput.trim();
  if (!trimmed) return null;
  return trimmed.length === 5 ? `${trimmed}:00` : trimmed;
};

const computeMinutesBetween = (start: string, end: string): number | null => {
  if (!start || !end) return null;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  if (
    Number.isNaN(sh) ||
    Number.isNaN(sm) ||
    Number.isNaN(eh) ||
    Number.isNaN(em)
  ) {
    return null;
  }
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : null;
};

type WorkoutSessionFormProps = Omit<WorkoutSessionModalProps, "isOpen">;

const WorkoutSessionForm: React.FC<WorkoutSessionFormProps> = ({
  editingWorkout,
  defaultDate,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const [workoutDate, setWorkoutDate] = useState(
    () => editingWorkout?.workoutDate ?? defaultDate ?? toLocalDateKey()
  );
  const [startTime, setStartTime] = useState(() =>
    toTimeInputValue(editingWorkout?.startTime)
  );
  const [endTime, setEndTime] = useState(() =>
    toTimeInputValue(editingWorkout?.endTime)
  );
  const [durationMinutes, setDurationMinutes] = useState(() =>
    editingWorkout?.durationMinutes != null
      ? String(editingWorkout.durationMinutes)
      : ""
  );
  const [notes, setNotes] = useState(() => editingWorkout?.notes ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleStartTimeChange = (value: string) => {
    setStartTime(value);
    const autoMinutes = computeMinutesBetween(value, endTime);
    if (autoMinutes !== null) {
      setDurationMinutes(String(autoMinutes));
    }
  };

  const handleEndTimeChange = (value: string) => {
    setEndTime(value);
    const autoMinutes = computeMinutesBetween(startTime, value);
    if (autoMinutes !== null) {
      setDurationMinutes(String(autoMinutes));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!workoutDate) {
      setValidationError("Workout date is required.");
      return;
    }

    if (startTime && endTime && endTime <= startTime) {
      setValidationError("End time must be after start time.");
      return;
    }

    let parsedDuration: number | null = null;
    if (durationMinutes.trim() !== "") {
      const num = Number(durationMinutes);
      if (!Number.isInteger(num) || num <= 0) {
        setValidationError("Duration must be a whole number greater than 0.");
        return;
      }
      parsedDuration = num;
    }

    const trimmedNotes = notes.trim();
    if (trimmedNotes.length > 500) {
      setValidationError("Notes cannot exceed 500 characters.");
      return;
    }

    setValidationError(null);

    const payload: UpsertWorkoutRequest = {
      workoutDate,
      startTime: toBackendLocalTime(startTime),
      endTime: toBackendLocalTime(endTime),
      durationMinutes: parsedDuration,
      notes: trimmedNotes || null,
    };

    await onSubmit(payload, editingWorkout?.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-white/[0.1] dark:bg-[#111622]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/[0.06]">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {editingWorkout ? "Edit Workout Session" : "Log Workout Session"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {editingWorkout
                ? "Update session date, timing, or notes"
                : "Create a session, then add exercises and sets inside it"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {validationError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400">
              {validationError}
            </div>
          )}

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-emerald-500" />
              Workout Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              required
              value={workoutDate}
              onChange={(e) => setWorkoutDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => handleStartTimeChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => handleEndTimeChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Duration (minutes)
            </label>
            <input
              type="number"
              min={1}
              step={1}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              placeholder="e.g., 45"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Session Notes
              </label>
              <span className="text-[11px] tabular-nums text-slate-400">
                {notes.length}/500
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Push day — felt strong on incline bench"
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0D111A] dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.04]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              {isSubmitting && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              {editingWorkout ? "Save Changes" : "Create Workout"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const WorkoutSessionModal: React.FC<WorkoutSessionModalProps> = ({
  isOpen,
  editingWorkout,
  defaultDate,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <WorkoutSessionForm
      key={editingWorkout ? `edit-${editingWorkout.id}` : `new-${defaultDate ?? ""}`}
      editingWorkout={editingWorkout}
      defaultDate={defaultDate}
      isSubmitting={isSubmitting}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
};