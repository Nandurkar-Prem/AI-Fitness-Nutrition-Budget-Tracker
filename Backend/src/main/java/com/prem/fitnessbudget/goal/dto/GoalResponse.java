package com.prem.fitnessbudget.goal.dto;

import com.prem.fitnessbudget.goal.enums.GoalStatus;
import com.prem.fitnessbudget.goal.enums.GoalType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class GoalResponse {

    private Long id;
    private Long userId;

    private GoalType goalType;
    private BigDecimal targetWeight;
    private Integer targetCalories;
    private BigDecimal targetProtein;
    private LocalDate targetDate;
    private GoalStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
