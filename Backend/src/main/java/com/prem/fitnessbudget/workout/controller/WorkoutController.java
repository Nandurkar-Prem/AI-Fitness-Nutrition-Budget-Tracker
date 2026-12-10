
package com.prem.fitnessbudget.workout.controller;

import com.prem.fitnessbudget.workout.dto.request.UpsertWorkoutRequest;
import com.prem.fitnessbudget.workout.dto.response.WorkoutResponse;
import com.prem.fitnessbudget.workout.service.WorkoutService;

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

    // CREATE WORKOUT
    @PostMapping
    public ResponseEntity<WorkoutResponse> createWorkout(
            @Valid @RequestBody UpsertWorkoutRequest request
    ) {

        // Temporary user ID until JWT integration.
        Long userId = 1L;

        WorkoutResponse response =
                workoutService.createWorkout(userId, request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // GET ALL WORKOUTS
    @GetMapping
    public ResponseEntity<List<WorkoutResponse>> getAllWorkouts() {

        Long userId = 1L;

        return ResponseEntity.ok(
                workoutService.getAllWorkouts(userId)
        );
    }

    // GET WORKOUT BY ID
    @GetMapping("/{workoutId}")
    public ResponseEntity<WorkoutResponse> getWorkoutById(
            @PathVariable Long workoutId
    ) {

        Long userId = 1L;

        return ResponseEntity.ok(
                workoutService.getWorkoutById(userId, workoutId)
        );
    }

    // GET WORKOUTS BY DATE
    @GetMapping("/date/{date}")
    public ResponseEntity<List<WorkoutResponse>> getWorkoutsByDate(
            @PathVariable LocalDate date
    ) {

        Long userId = 1L;

        return ResponseEntity.ok(
                workoutService.getWorkoutsByDate(userId, date)
        );
    }

    // GET WORKOUTS BY DATE RANGE
    @GetMapping("/date-range")
    public ResponseEntity<List<WorkoutResponse>> getWorkoutsBetweenDates(
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate
    ) {

        Long userId = 1L;

        return ResponseEntity.ok(
                workoutService.getWorkoutsBetweenDates(
                        userId,
                        startDate,
                        endDate
                )
        );
    }

    // UPDATE WORKOUT
    @PutMapping("/{workoutId}")
    public ResponseEntity<WorkoutResponse> updateWorkout(
            @PathVariable Long workoutId,
            @Valid @RequestBody UpsertWorkoutRequest request
    ) {

        Long userId = 1L;

        return ResponseEntity.ok(
                workoutService.updateWorkout(
                        userId,
                        workoutId,
                        request
                )
        );
    }

    // DELETE WORKOUT
    @DeleteMapping("/{workoutId}")
    public ResponseEntity<Void> deleteWorkout(
            @PathVariable Long workoutId
    ) {

        Long userId = 1L;

        workoutService.deleteWorkout(userId, workoutId);

        return ResponseEntity.noContent().build();
    }
}
