
package com.prem.fitnessbudget.workout.dto.response;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.List;

public record WorkoutResponse(

        Long id,

        LocalDate workoutDate,

        LocalTime startTime,

        LocalTime endTime,

        Integer durationMinutes,

        String notes,

        List<WorkoutExerciseResponse> workoutExercises,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}
