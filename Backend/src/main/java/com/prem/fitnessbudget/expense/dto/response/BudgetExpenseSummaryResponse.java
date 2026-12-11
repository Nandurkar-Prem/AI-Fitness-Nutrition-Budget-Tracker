
package com.prem.fitnessbudget.expense.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class BudgetExpenseSummaryResponse {

    private Long budgetId;
    private String budgetName;

    private BigDecimal totalBudget;
    private BigDecimal totalSpent;
    private BigDecimal remainingAmount;

    private BigDecimal utilizationPercentage;

    private boolean exceeded;

    private String currency;

    private LocalDate startDate;
    private LocalDate endDate;
}
