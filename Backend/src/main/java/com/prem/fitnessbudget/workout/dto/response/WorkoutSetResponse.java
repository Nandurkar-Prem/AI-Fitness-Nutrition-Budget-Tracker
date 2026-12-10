
package com.prem.fitnessbudget.workout.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record WorkoutSetResponse(

        Long id,

        Integer setNumber,

        Integer repetitions,

        BigDecimal weight,

        Integer durationSeconds,

        BigDecimal distance,

        String notes,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}
