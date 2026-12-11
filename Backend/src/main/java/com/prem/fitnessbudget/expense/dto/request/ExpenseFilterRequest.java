
package com.prem.fitnessbudget.expense.dto.request;

import java.time.LocalDate;

import com.prem.fitnessbudget.expense.enums.ExpenseCategoryType;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ExpenseFilterRequest {

    private LocalDate startDate;

    private LocalDate endDate;

    private ExpenseCategoryType category;

    @Positive(message = "Budget ID must be positive")
    private Long budgetId;

    @Pattern(regexp = "^[A-Z]{3}$", message = "Currency must be a valid 3-letter uppercase code")
    private String currency;
}
