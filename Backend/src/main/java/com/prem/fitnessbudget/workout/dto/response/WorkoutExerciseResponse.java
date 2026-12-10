
package com.prem.fitnessbudget.workout.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record WorkoutExerciseResponse(

        Long id,

        ExerciseResponse exercise,

        Integer displayOrder,

        String notes,

        List<WorkoutSetResponse> sets,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}
