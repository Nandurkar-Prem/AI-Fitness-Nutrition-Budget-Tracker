
package com.prem.fitnessbudget.workout.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public record AddWorkoutExerciseRequest(

        @NotNull(message = "Exercise ID is required")
        @Positive(message = "Exercise ID must be positive")
        Long exerciseId,

        @NotNull(message = "Display order is required")
        @PositiveOrZero(message = "Display order cannot be negative")
        Integer displayOrder,

        String notes

) {
}
