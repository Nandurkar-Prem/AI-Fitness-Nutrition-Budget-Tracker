
package com.prem.fitnessbudget.workout.service;

import com.prem.fitnessbudget.workout.dto.request.AddWorkoutExerciseRequest;
import com.prem.fitnessbudget.workout.dto.request.UpdateWorkoutExerciseRequest;
import com.prem.fitnessbudget.workout.dto.response.WorkoutExerciseResponse;

import java.util.List;

public interface WorkoutExerciseService {

    WorkoutExerciseResponse addExerciseToWorkout(
            Long userId,
            Long workoutId,
            AddWorkoutExerciseRequest request
    );

    WorkoutExerciseResponse updateWorkoutExercise(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            UpdateWorkoutExerciseRequest request
    );

    WorkoutExerciseResponse getWorkoutExerciseById(
            Long userId,
            Long workoutId,
            Long workoutExerciseId
    );

    List<WorkoutExerciseResponse> getWorkoutExercises(
            Long userId,
            Long workoutId
    );

    void removeExerciseFromWorkout(
            Long userId,
            Long workoutId,
            Long workoutExerciseId
    );
}
