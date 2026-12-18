
package com.prem.fitnessbudget.workout.controller;

import com.prem.fitnessbudget.security.SecurityUtils;
import com.prem.fitnessbudget.workout.dto.request.UpsertWorkoutSetRequest;
import com.prem.fitnessbudget.workout.dto.response.WorkoutSetResponse;
import com.prem.fitnessbudget.workout.service.WorkoutSetService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(
        "/api/workouts/{workoutId}/exercises/{workoutExerciseId}/sets"
)
@RequiredArgsConstructor
public class WorkoutSetController {

    private final WorkoutSetService workoutSetService;
    private final SecurityUtils securityUtils;

    // ADD WORKOUT SET
    @PostMapping
    public ResponseEntity<WorkoutSetResponse> addWorkoutSet(
            @PathVariable Long workoutId,
            @PathVariable Long workoutExerciseId,
            @Valid @RequestBody UpsertWorkoutSetRequest request
    ) {

        Long userId = securityUtils.getAuthenticatedUserId();

        WorkoutSetResponse response =
                workoutSetService.addWorkoutSet(
                        userId,
                        workoutId,
                        workoutExerciseId,
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // GET ALL SETS
    @GetMapping
    public ResponseEntity<List<WorkoutSetResponse>> getWorkoutSets(
            @PathVariable Long workoutId,
            @PathVariable Long workoutExerciseId
    ) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutSetService.getWorkoutSets(
                        userId,
                        workoutId,
                        workoutExerciseId
                )
        );
    }

    // GET SET BY ID
    @GetMapping("/{setId}")
    public ResponseEntity<WorkoutSetResponse> getWorkoutSetById(
            @PathVariable Long workoutId,
            @PathVariable Long workoutExerciseId,
            @PathVariable Long setId
    ) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutSetService.getWorkoutSetById(
                        userId,
                        workoutId,
                        workoutExerciseId,
                        setId
                )
        );
    }

    // UPDATE WORKOUT SET
    @PutMapping("/{setId}")
    public ResponseEntity<WorkoutSetResponse> updateWorkoutSet(
            @PathVariable Long workoutId,
            @PathVariable Long workoutExerciseId,
            @PathVariable Long setId,
            @Valid @RequestBody UpsertWorkoutSetRequest request
    ) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                workoutSetService.updateWorkoutSet(
                        userId,
                        workoutId,
                        workoutExerciseId,
                        setId,
                        request
                )
        );
    }

    // DELETE WORKOUT SET
    @DeleteMapping("/{setId}")
    public ResponseEntity<Void> deleteWorkoutSet(
            @PathVariable Long workoutId,
            @PathVariable Long workoutExerciseId,
            @PathVariable Long setId
    ) {

        Long userId = securityUtils.getAuthenticatedUserId();

        workoutSetService.deleteWorkoutSet(
                userId,
                workoutId,
                workoutExerciseId,
                setId
        );

        return ResponseEntity.noContent().build();
    }
}
