
package com.prem.fitnessbudget.expense.dto.request;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.prem.fitnessbudget.expense.enums.ExpenseCategoryType;
import com.prem.fitnessbudget.expense.enums.PaymentMethod;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateExpenseRequest {

    @NotNull(message = "Expense category is required")
    private ExpenseCategoryType category;

    @NotBlank(message = "Expense title is required")
    @Size(max = 150, message = "Title cannot exceed 150 characters")
    private String title;

    @Size(max = 500, message = "Description cannot exceed 500 characters")
    private String description;

    @NotNull(message = "Expense amount is required")
    @DecimalMin(value = "0.01", message = "Expense amount must be greater than zero")
    @Digits(integer = 10, fraction = 2)
    private BigDecimal amount;

    @NotBlank(message = "Currency is required")
    @Pattern(regexp = "^[A-Z]{3}$", message = "Currency must be a valid 3-letter uppercase code")
    private String currency;

    @NotNull(message = "Expense date is required")
    private LocalDate expenseDate;

    @Size(max = 150, message = "Merchant name cannot exceed 150 characters")
    private String merchant;

    private PaymentMethod paymentMethod;

    @Positive(message = "Budget ID must be positive")
    private Long budgetId;
}
