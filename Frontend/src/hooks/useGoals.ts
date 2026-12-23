import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { GoalRequest, GoalStatus } from "../components/types/goal.types";
import { goalApi } from "../services/goalApi";

export const goalKeys = {
  all: ["goals"] as const,
  list: () => [...goalKeys.all, "list"] as const,
  detail: (id: number) => [...goalKeys.all, "detail", id] as const,
};

function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "response" in err) {
    const res = (err as { response?: { data?: { message?: string } } })
      .response;
    if (res?.data?.message) return res.data.message;
  }
  return err instanceof Error ? err.message : fallback;
}

export function useMyGoals() {
  return useQuery({
    queryKey: goalKeys.list(),
    queryFn: goalApi.getMyGoals,
  });
}

export function useGoal(id: number | null | undefined) {
  return useQuery({
    queryKey: goalKeys.detail(id ?? -1),
    queryFn: () => goalApi.getGoalById(id as number),
    enabled: typeof id === "number" && id > 0,
  });
}

export function useCreateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GoalRequest) => goalApi.createGoal(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: goalKeys.all });
      toast.success(`Goal created (#${created.id}).`);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to create goal."));
    },
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: GoalRequest }) =>
      goalApi.updateGoal(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: goalKeys.all });
      toast.success(`Goal #${updated.id} updated.`);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to update goal."));
    },
  });
}

export function useUpdateGoalStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: GoalStatus }) =>
      goalApi.updateGoalStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: goalKeys.all });
      toast.success(`Goal #${updated.id} marked ${updated.status}.`);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to update goal status."));
    },
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => goalApi.deleteGoal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: goalKeys.all });
      toast.success("Goal deleted.");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to delete goal."));
    },
  });
}