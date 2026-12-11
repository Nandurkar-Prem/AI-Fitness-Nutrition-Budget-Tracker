
package com.prem.fitnessbudget.expense.dto.response;

import java.math.BigDecimal;

import com.prem.fitnessbudget.expense.enums.ExpenseCategoryType;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CategoryExpenseSummaryResponse {

    private ExpenseCategoryType category;

    private String currency;

    private BigDecimal totalAmount;
    private Long transactionCount;

    private BigDecimal percentage;
}
