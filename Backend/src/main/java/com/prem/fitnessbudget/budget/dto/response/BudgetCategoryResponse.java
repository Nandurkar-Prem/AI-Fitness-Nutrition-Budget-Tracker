
package com.prem.fitnessbudget.budget.dto.response;

import java.math.BigDecimal;

import com.prem.fitnessbudget.budget.enums.BudgetCategoryType;

public record BudgetCategoryResponse(

        Long id,
        BudgetCategoryType category,
        BigDecimal allocatedAmount

) {
}
