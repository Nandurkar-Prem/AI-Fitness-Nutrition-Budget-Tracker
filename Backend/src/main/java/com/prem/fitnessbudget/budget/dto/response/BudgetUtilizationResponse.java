
package com.prem.fitnessbudget.budget.dto.response;

import java.math.BigDecimal;

public record BudgetUtilizationResponse(

        Long budgetId,
        BigDecimal totalBudget,
        BigDecimal totalSpent,
        BigDecimal remainingAmount,
        BigDecimal utilizationPercentage,
        boolean exceeded

) {
}
