
package com.prem.fitnessbudget.workout.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record UpdateWorkoutExerciseRequest(

        @NotNull(message = "Display order is required")
        @PositiveOrZero(message = "Display order cannot be negative")
        Integer displayOrder,

        String notes

) {
}
