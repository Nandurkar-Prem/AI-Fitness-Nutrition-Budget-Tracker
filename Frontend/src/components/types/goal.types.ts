export const GOAL_TYPES = [
  "WEIGHT_LOSS",
  "WEIGHT_GAIN",
  "MUSCLE_GAIN",
  "MAINTAIN_WEIGHT",
  "GENERAL_FITNESS",
] as const;

export type GoalType = (typeof GOAL_TYPES)[number];

export const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  WEIGHT_LOSS: "Weight Loss",
  WEIGHT_GAIN: "Weight Gain",
  MUSCLE_GAIN: "Muscle Gain",
  MAINTAIN_WEIGHT: "Maintain Weight",
  GENERAL_FITNESS: "General Fitness",
};

export const GOAL_STATUSES = ["ACTIVE", "COMPLETED", "CANCELLED"] as const;

export type GoalStatus = (typeof GOAL_STATUSES)[number];

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export interface GoalRequest {
  goalType: GoalType;
  targetWeight?: number | null;
  targetCalories?: number | null;
  targetProtein?: number | null;
  targetDate?: string | null;
}

export interface GoalResponse {
  id: number;
  userId: number;
  goalType: GoalType;
  targetWeight: number | null;
  targetCalories: number | null;
  targetProtein: number | null;
  targetDate: string | null;
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
}