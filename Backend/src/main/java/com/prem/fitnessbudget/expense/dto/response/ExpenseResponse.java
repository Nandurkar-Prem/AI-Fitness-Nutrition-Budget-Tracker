
package com.prem.fitnessbudget.expense.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.prem.fitnessbudget.expense.enums.ExpenseCategoryType;
import com.prem.fitnessbudget.expense.enums.PaymentMethod;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ExpenseResponse {

    private Long id;
    private Long userId;
    private Long budgetId;

    private ExpenseCategoryType category;
    private String title;
    private String description;

    private BigDecimal amount;
    private String currency;

    private LocalDate expenseDate;
    private String merchant;
    private PaymentMethod paymentMethod;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
