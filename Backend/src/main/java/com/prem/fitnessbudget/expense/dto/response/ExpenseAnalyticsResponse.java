
package com.prem.fitnessbudget.expense.dto.response;

import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ExpenseAnalyticsResponse {

    private MonthlyExpenseSummaryResponse monthlySummary;

    private List<CategoryExpenseSummaryResponse> categorySummaries;
}
