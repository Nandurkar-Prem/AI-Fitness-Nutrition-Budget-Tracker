
package com.prem.fitnessbudget.expense.service;

import java.util.List;

import com.prem.fitnessbudget.expense.dto.response.BudgetCategorySpendingResponse;
import com.prem.fitnessbudget.expense.dto.response.BudgetExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.CategoryExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.ExpenseAnalyticsResponse;
import com.prem.fitnessbudget.expense.dto.response.MonthlyExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.MonthlySpendingTrendResponse;

public interface ExpenseAnalyticsService {

    // Monthly expense summary
    MonthlyExpenseSummaryResponse getMonthlySummary(
            Long userId,
            int year,
            int month,
            String currency
    );

    // Category-wise expense summary
    List<CategoryExpenseSummaryResponse> getCategorySummary(
            Long userId,
            int year,
            int month,
            String currency
    );

    // Combined expense analytics
    ExpenseAnalyticsResponse getExpenseAnalytics(
            Long userId,
            int year,
            int month,
            String currency
    );

    // Monthly spending trends
    List<MonthlySpendingTrendResponse> getMonthlySpendingTrends(
            Long userId,
            int year,
            String currency
    );

    // Overall budget spending summary
    BudgetExpenseSummaryResponse getBudgetExpenseSummary(
            Long userId,
            Long budgetId
    );

    // Budget category spending summary
    List<BudgetCategorySpendingResponse> getBudgetCategorySpending(
            Long userId,
            Long budgetId
    );
}
