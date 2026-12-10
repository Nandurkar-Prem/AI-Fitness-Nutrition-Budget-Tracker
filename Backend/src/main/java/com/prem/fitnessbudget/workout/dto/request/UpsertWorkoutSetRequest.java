
package com.prem.fitnessbudget.workout.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record UpsertWorkoutSetRequest(

        @NotNull(message = "Set number is required")
        @Positive(message = "Set number must be greater than zero")
        Integer setNumber,

        @Positive(message = "Repetitions must be greater than zero")
        Integer repetitions,

        @DecimalMin(
                value = "0.0",
                message = "Weight cannot be negative"
        )
        BigDecimal weight,

        @Positive(message = "Duration must be greater than zero")
        Integer durationSeconds,

        @DecimalMin(
                value = "0.0",
                message = "Distance cannot be negative"
        )
        BigDecimal distance,

        @Size(
                max = 500,
                message = "Notes cannot exceed 500 characters"
        )
        String notes

) {
}
