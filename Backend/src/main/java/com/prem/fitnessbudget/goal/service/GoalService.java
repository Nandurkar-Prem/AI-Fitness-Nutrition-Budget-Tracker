package com.prem.fitnessbudget.goal.service;

import com.prem.fitnessbudget.goal.dto.GoalRequest;
import com.prem.fitnessbudget.goal.dto.GoalResponse;
import com.prem.fitnessbudget.goal.enums.GoalStatus;

import java.util.List;

public interface GoalService {
    GoalResponse createMyGoal(GoalRequest request, Long userId);

    List<GoalResponse> getMyGoals(Long userId);

    GoalResponse getGoalById(Long userId, Long goalId);

    GoalResponse updateGoal(Long userId, Long goalId, GoalRequest request);

    GoalResponse updateGoalStatus(Long userId, Long goalId, GoalStatus newStatus);

    void deleteGoal(Long userId, Long goalId);
}
