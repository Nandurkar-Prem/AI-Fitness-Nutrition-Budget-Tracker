
package com.prem.fitnessbudget.budget.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.prem.fitnessbudget.budget.enums.BudgetPeriod;

public record BudgetResponse(

        Long id,
        Long userId,
        String name,
        String description,
        BigDecimal totalAmount,
        String currency,
        BudgetPeriod budgetPeriod,
        LocalDate startDate,
        LocalDate endDate,
        boolean active,
        List<BudgetCategoryResponse> categories,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {
}
