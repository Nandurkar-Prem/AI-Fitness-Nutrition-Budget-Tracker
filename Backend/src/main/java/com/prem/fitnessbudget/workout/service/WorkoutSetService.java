
package com.prem.fitnessbudget.workout.service;

import com.prem.fitnessbudget.workout.dto.request.UpsertWorkoutSetRequest;
import com.prem.fitnessbudget.workout.dto.response.WorkoutSetResponse;

import java.util.List;

public interface WorkoutSetService {

    WorkoutSetResponse addWorkoutSet(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            UpsertWorkoutSetRequest request
    );

    WorkoutSetResponse updateWorkoutSet(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            Long setId,
            UpsertWorkoutSetRequest request
    );

    WorkoutSetResponse getWorkoutSetById(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            Long setId
    );

    List<WorkoutSetResponse> getWorkoutSets(
            Long userId,
            Long workoutId,
            Long workoutExerciseId
    );

    void deleteWorkoutSet(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            Long setId
    );
}
