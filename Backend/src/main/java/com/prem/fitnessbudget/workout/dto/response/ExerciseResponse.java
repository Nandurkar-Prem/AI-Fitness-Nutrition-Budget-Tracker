
package com.prem.fitnessbudget.workout.dto.response;

import com.prem.fitnessbudget.workout.enums.ExerciseCategory;
import com.prem.fitnessbudget.workout.enums.DifficultyLevel;

import java.time.LocalDateTime;

public record ExerciseResponse(

        Long id,

        String name,

        String description,

        ExerciseCategory category,

        String muscleGroup,

        String equipment,

        DifficultyLevel difficultyLevel,

        Boolean active,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}
