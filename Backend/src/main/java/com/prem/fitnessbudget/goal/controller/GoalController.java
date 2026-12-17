package com.prem.fitnessbudget.goal.controller;

import com.prem.fitnessbudget.goal.dto.GoalRequest;
import com.prem.fitnessbudget.goal.dto.GoalResponse;
import com.prem.fitnessbudget.goal.enums.GoalStatus;
import com.prem.fitnessbudget.goal.service.GoalService;
import com.prem.fitnessbudget.security.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    private final GoalService goalService;
    private final SecurityUtils securityUtils;

    public GoalController(GoalService goalService,
                          SecurityUtils securityUtils){
        this.goalService = goalService;
        this.securityUtils = securityUtils;
    }

    @PostMapping
    public ResponseEntity<GoalResponse> createGoal(@Valid @RequestBody GoalRequest request){
        Long userId = securityUtils.getAuthenticatedUserId();

        GoalResponse response =
                goalService.createMyGoal(request, userId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<GoalResponse>> getMyGoals() {

        Long userId = securityUtils.getAuthenticatedUserId();

        List<GoalResponse> goals =
                goalService.getMyGoals(userId);

        return ResponseEntity.ok(goals);
    }

    // GET A SPECIFIC GOAL
    @GetMapping("/{id}")
    public ResponseEntity<GoalResponse> getGoalById(
            @PathVariable Long id) {

        Long userId = securityUtils.getAuthenticatedUserId();

        GoalResponse response =
                goalService.getGoalById(userId, id);

        return ResponseEntity.ok(response);
    }

    // UPDATE GOAL DETAILS
    @PutMapping("/{id}")
    public ResponseEntity<GoalResponse> updateGoal(
            @PathVariable Long id,
            @Valid @RequestBody GoalRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        GoalResponse response =
                goalService.updateGoal(userId, id, request);

        return ResponseEntity.ok(response);
    }

    // UPDATE GOAL STATUS
    @PatchMapping("/{id}/status")
    public ResponseEntity<GoalResponse> updateGoalStatus(
            @PathVariable Long id,
            @RequestParam GoalStatus status) {

        Long userId = securityUtils.getAuthenticatedUserId();

        GoalResponse response =
                goalService.updateGoalStatus(
                        userId, id, status
                );

        return ResponseEntity.ok(response);
    }

    // DELETE GOAL
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(
            @PathVariable Long id) {

        Long userId = securityUtils.getAuthenticatedUserId();

        goalService.deleteGoal(userId, id);

        return ResponseEntity.noContent().build();
    }
}
