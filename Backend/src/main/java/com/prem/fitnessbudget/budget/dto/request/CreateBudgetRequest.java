
package com.prem.fitnessbudget.budget.dto.request;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.prem.fitnessbudget.budget.enums.BudgetPeriod;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateBudgetRequest(

        @NotBlank(message = "Budget name is required")
        @Size(max = 100, message = "Budget name cannot exceed 100 characters")
        String name,

        @Size(max = 500, message = "Description cannot exceed 500 characters")
        String description,

        @NotNull(message = "Total budget amount is required")
        @DecimalMin(value = "0.01", message = "Budget amount must be greater than zero")
        @Digits(integer = 10, fraction = 2, message = "Budget amount must have at most 10 integer digits and 2 decimal places")
        BigDecimal totalAmount,

        @NotBlank(message = "Currency is required")
        @Pattern(regexp = "^[A-Z]{3}$", message = "Currency must be a valid three-letter uppercase currency code")
        String currency,

        @NotNull(message = "Budget period is required")
        BudgetPeriod budgetPeriod,

        @NotNull(message = "Start date is required")
        LocalDate startDate,

        @NotNull(message = "End date is required")
        LocalDate endDate,

        @Valid
        List<BudgetCategoryRequest> categories

) {
}
