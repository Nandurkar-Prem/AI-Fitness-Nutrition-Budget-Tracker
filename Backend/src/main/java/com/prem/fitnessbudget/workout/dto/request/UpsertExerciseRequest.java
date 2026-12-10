
package com.prem.fitnessbudget.workout.dto.request;

import com.prem.fitnessbudget.workout.enums.ExerciseCategory;
import com.prem.fitnessbudget.workout.enums.DifficultyLevel;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpsertExerciseRequest(

        @NotBlank(message = "Exercise name is required")
        @Size(
                max = 150,
                message = "Exercise name cannot exceed 150 characters"
        )
        String name,

        String description,

        @NotNull(message = "Exercise category is required")
        ExerciseCategory category,

        @Size(
                max = 100,
                message = "Muscle group cannot exceed 100 characters"
        )
        String muscleGroup,

        @Size(
                max = 100,
                message = "Equipment cannot exceed 100 characters"
        )
        String equipment,

        DifficultyLevel difficultyLevel

) {
}
