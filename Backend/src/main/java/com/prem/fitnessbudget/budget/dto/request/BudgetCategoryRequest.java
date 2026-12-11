
package com.prem.fitnessbudget.budget.dto.request;

import java.math.BigDecimal;

import com.prem.fitnessbudget.budget.enums.BudgetCategoryType;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record BudgetCategoryRequest(

        @NotNull(message = "Budget category is required")
        BudgetCategoryType category,

        @NotNull(message = "Allocated amount is required")
        @DecimalMin(value = "0.01", message = "Allocated amount must be greater than zero")
        @Digits(integer = 10, fraction = 2, message = "Allocated amount must have at most 10 integer digits and 2 decimal places")
        BigDecimal allocatedAmount

) {
}
