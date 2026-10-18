package com.prem.fitnessbudget.goal.dto;

import com.prem.fitnessbudget.goal.enums.GoalType;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class GoalRequest {
    @NotNull(message = "Goal type is required")
    private GoalType goalType;

    @Positive(message = "Target weight must be positive")
    private BigDecimal targetWeight;

    @Positive(message = "Target calories must be positive")
    private Integer targetCalories;

    @PositiveOrZero(message = "Target protein cannot be negative")
    private BigDecimal targetProtein;

    @FutureOrPresent(message = "Target date cannot be in the past")
    private LocalDate targetDate;
}
