
package com.prem.fitnessbudget.expense.dto.response;

import java.math.BigDecimal;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MonthlyExpenseSummaryResponse {

    private int year;
    private int month;

    private String currency;

    private BigDecimal totalExpenses;
    private Long totalTransactions;
    private BigDecimal averageExpense;
}
