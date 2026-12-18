
package com.prem.fitnessbudget.workout.controller;

import com.prem.fitnessbudget.security.SecurityUtils;
import com.prem.fitnessbudget.workout.dto.request.AddWorkoutExerciseRequest;
import com.prem.fitnessbudget.workout.dto.request.UpdateWorkoutExerciseRequest;
import com.prem.fitnessbudget.workout.dto.response.WorkoutExerciseResponse;
import com.prem.fitnessbudget.workout.service.WorkoutExerciseService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workouts/{workoutId}/exercises")
@RequiredArgsConstructor
public class WorkoutExerciseController {

    private final WorkoutExerciseService workoutExerciseService;
    private final SecurityUtils securityUtils;

    // ADD EXERCISE TO WORKOUTS
    @PostMapping
    public ResponseEntity<WorkoutExerciseResponse> addExerciseToWorkout(
            @PathVariable Long workoutId,
            @Valid @RequestBody AddWorkoutExerciseRequest request
    ) {

        Long userId = securityUtils.getAuthenticatedUserId();

        WorkoutExerciseResponse response =
                workoutExerciseService.addExerciseToWorkout(
                        userId,
                        workoutId,
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // GET ALL EXERCISES IN A WORKOUT
    @GetMapping
    public ResponseEntity<List<WorkoutExerciseResponse>> getWorkoutExercises(
            @PathVariable Long workoutId
    ) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutExerciseService.getWorkoutExercises(
                        userId,
                        workoutId
                )
        );
    }

    // GET WORKOUT EXERCISE BY ID
    @GetMapping("/{workoutExerciseId}")
    public ResponseEntity<WorkoutExerciseResponse> getWorkoutExerciseById(
            @PathVariable Long workoutId,
            @PathVariable Long workoutExerciseId
    ) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutExerciseService.getWorkoutExerciseById(
                        userId,
                        workoutId,
                        workoutExerciseId
                )
        );
    }

    // UPDATE WORKOUT EXERCISE
    @PutMapping("/{workoutExerciseId}")
    public ResponseEntity<WorkoutExerciseResponse> updateWorkoutExercise(
            @PathVariable Long workoutId,
            @PathVariable Long workoutExerciseId,
            @Valid @RequestBody UpdateWorkoutExerciseRequest request
    ) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutExerciseService.updateWorkoutExercise(
                        userId,
                        workoutId,
                        workoutExerciseId,
                        request
                )
        );
    }

    // REMOVE EXERCISE FROM WORKOUT
    @DeleteMapping("/{workoutExerciseId}")
    public ResponseEntity<Void> removeExerciseFromWorkout(
            @PathVariable Long workoutId,
            @PathVariable Long workoutExerciseId
    ) {

        Long userId = securityUtils.getAuthenticatedUserId();

        workoutExerciseService.removeExerciseFromWorkout(
                userId,
                workoutId,
                workoutExerciseId
        );

        return ResponseEntity.noContent().build();
    }
}
