
package com.prem.fitnessbudget.expense.dto.response;

import java.math.BigDecimal;

import com.prem.fitnessbudget.expense.enums.ExpenseCategoryType;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class BudgetCategorySpendingResponse {

    private ExpenseCategoryType category;

    private BigDecimal allocatedAmount;
    private BigDecimal spentAmount;
    private BigDecimal remainingAmount;

    private BigDecimal utilizationPercentage;

    private boolean exceeded;

    private String currency;
}
