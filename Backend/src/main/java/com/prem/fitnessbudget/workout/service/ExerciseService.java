
package com.prem.fitnessbudget.workout.service;

import com.prem.fitnessbudget.workout.dto.request.UpsertExerciseRequest;
import com.prem.fitnessbudget.workout.dto.response.ExerciseResponse;
import com.prem.fitnessbudget.workout.enums.ExerciseCategory;

import java.util.List;

public interface ExerciseService {

    ExerciseResponse createExercise(UpsertExerciseRequest request);

    ExerciseResponse updateExercise(
            Long exerciseId,
            UpsertExerciseRequest request
    );

    ExerciseResponse getExerciseById(Long exerciseId);

    List<ExerciseResponse> getAllExercises();

    List<ExerciseResponse> getExercisesByCategory(
            ExerciseCategory category
    );

    List<ExerciseResponse> getActiveExercises();

    List<ExerciseResponse> getActiveExercisesByCategory(
            ExerciseCategory category
    );

    void deactivateExercise(Long exerciseId);
}
