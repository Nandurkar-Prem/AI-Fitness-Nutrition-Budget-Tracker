package com.prem.fitnessbudget.goal.service;

import com.prem.fitnessbudget.goal.dto.GoalRequest;
import com.prem.fitnessbudget.goal.dto.GoalResponse;
import com.prem.fitnessbudget.goal.entity.Goal;
import com.prem.fitnessbudget.goal.enums.GoalStatus;
import com.prem.fitnessbudget.goal.repository.GoalRepository;
import com.prem.fitnessbudget.user.entity.User;
import com.prem.fitnessbudget.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class GoalServiceImpl implements GoalService{

    private final GoalRepository goalRepository;
    private final UserRepository userRepository;

    public GoalServiceImpl(GoalRepository goalRepository,
                           UserRepository userRepository){
        this.goalRepository = goalRepository;
        this.userRepository = userRepository;
    }


    @Override
    @Transactional
    public GoalResponse createMyGoal(GoalRequest request, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User not found"
                        )
                );

        boolean hasActiveGoal =
                goalRepository.existsByUser_IdAndStatus(
                        userId, GoalStatus.ACTIVE
                );

        if (hasActiveGoal) {
            throw new IllegalStateException(
                    "You already have an active goal"
            );
        }

        Goal goal = new Goal();

        goal.setUser(user);
        goal.setGoalType(request.getGoalType());
        goal.setTargetWeight(request.getTargetWeight());
        goal.setTargetCalories(request.getTargetCalories());
        goal.setTargetProtein(request.getTargetProtein());
        goal.setTargetDate(request.getTargetDate());
        goal.setStatus(GoalStatus.ACTIVE);

        Goal savedGoal = goalRepository.save(goal);

        return mapToResponse(savedGoal);
    }

    @Override
    public List<GoalResponse> getMyGoals(Long userId) {
        return goalRepository.findAllByUser_Id(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public GoalResponse getGoalById(Long userId, Long goalId) {
        Goal goal = getOwnedGoal(userId, goalId);
        return mapToResponse(goal);
    }

    @Override
    public GoalResponse updateGoal(Long userId, Long goalId, GoalRequest request) {
        Goal goal = getOwnedGoal(userId, goalId);

        goal.setGoalType(request.getGoalType());
        goal.setTargetWeight(request.getTargetWeight());
        goal.setTargetCalories(request.getTargetCalories());
        goal.setTargetProtein(request.getTargetProtein());
        goal.setTargetDate(request.getTargetDate());

        Goal updatedGoal = goalRepository.save(goal);

        return mapToResponse(updatedGoal);
    }

    @Override
    public GoalResponse updateGoalStatus(Long userId, Long goalId, GoalStatus newStatus) {
        if (newStatus == null) {
            throw new IllegalArgumentException(
                    "Goal status is required"
            );
        }

        Goal goal = getOwnedGoal(userId, goalId);

        if (newStatus == GoalStatus.ACTIVE
                && goalRepository
                .existsByUser_IdAndStatusAndIdNot(
                        userId,
                        GoalStatus.ACTIVE,
                        goalId
                )) {
            throw new IllegalStateException(
                    "You already have another active goal"
            );
        }

        goal.setStatus(newStatus);

        Goal updatedGoal = goalRepository.save(goal);

        return mapToResponse(updatedGoal);
    }

    @Override
    public void deleteGoal(Long userId, Long goalId) {
        Goal goal = getOwnedGoal(userId, goalId);
        goalRepository.delete(goal);
    }

    private Goal getOwnedGoal(Long userId, Long goalId) {

        return goalRepository
                .findByIdAndUser_Id(goalId, userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Goal not found for this user"
                        )
                );
    }

    private GoalResponse mapToResponse(Goal goal) {

        return new GoalResponse(
                goal.getId(),
                goal.getUser().getId(),
                goal.getGoalType(),
                goal.getTargetWeight(),
                goal.getTargetCalories(),
                goal.getTargetProtein(),
                goal.getTargetDate(),
                goal.getStatus(),
                goal.getCreatedAt(),
                goal.getUpdatedAt()
        );
    }
}
