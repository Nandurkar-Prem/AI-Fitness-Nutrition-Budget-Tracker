
package com.prem.fitnessbudget.workout.controller;

import com.prem.fitnessbudget.workout.dto.request.UpsertWorkoutRequest;
import com.prem.fitnessbudget.workout.dto.response.WorkoutResponse;
import com.prem.fitnessbudget.workout.service.WorkoutService;
import com.prem.fitnessbudget.security.SecurityUtils;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/workouts")
@RequiredArgsConstructor
public class WorkoutController {

    private final WorkoutService workoutService;
    private final SecurityUtils securityUtils;

    @PostMapping
    public ResponseEntity<WorkoutResponse> createWorkout(
            @Valid @RequestBody UpsertWorkoutRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        WorkoutResponse response =
                workoutService.createWorkout(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<WorkoutResponse>> getAllWorkouts() {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutService.getAllWorkouts(userId)
        );
    }

    @GetMapping("/{workoutId}")
    public ResponseEntity<WorkoutResponse> getWorkoutById(
            @PathVariable Long workoutId) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutService.getWorkoutById(userId, workoutId)
        );
    }

    @GetMapping("/date/{date}")
    public ResponseEntity<List<WorkoutResponse>> getWorkoutsByDate(
            @PathVariable LocalDate date) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutService.getWorkoutsByDate(userId, date)
        );
    }

    @GetMapping("/date-range")
    public ResponseEntity<List<WorkoutResponse>> getWorkoutsBetweenDates(
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutService.getWorkoutsBetweenDates(
                        userId, startDate, endDate
                )
        );
    }

    @PutMapping("/{workoutId}")
    public ResponseEntity<WorkoutResponse> updateWorkout(
            @PathVariable Long workoutId,
            @Valid @RequestBody UpsertWorkoutRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutService.updateWorkout(userId, workoutId, request)
        );
    }

    @DeleteMapping("/{workoutId}")
    public ResponseEntity<Void> deleteWorkout(
            @PathVariable Long workoutId) {

        Long userId = securityUtils.getAuthenticatedUserId();

        workoutService.deleteWorkout(userId, workoutId);

        return ResponseEntity.noContent().build();
    }
}
