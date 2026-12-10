
package com.prem.fitnessbudget.workout.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public record UpsertWorkoutRequest(

        @NotNull(message = "Workout date is required")
        LocalDate workoutDate,

        LocalTime startTime,

        LocalTime endTime,

        @Positive(message = "Duration must be greater than zero")
        Integer durationMinutes,

        @Size(
                max = 500,
                message = "Notes cannot exceed 500 characters"
        )
        String notes

) {
}
