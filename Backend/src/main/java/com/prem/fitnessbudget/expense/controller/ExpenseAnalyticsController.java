
package com.prem.fitnessbudget.expense.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.prem.fitnessbudget.expense.dto.response.BudgetCategorySpendingResponse;
import com.prem.fitnessbudget.expense.dto.response.BudgetExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.CategoryExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.ExpenseAnalyticsResponse;
import com.prem.fitnessbudget.expense.dto.response.MonthlyExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.MonthlySpendingTrendResponse;
import com.prem.fitnessbudget.expense.service.ExpenseAnalyticsService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/expenses/analytics")
@RequiredArgsConstructor
public class ExpenseAnalyticsController {

    private final ExpenseAnalyticsService analyticsService;

    // Temporary user ID until JWT integration
    private static final Long USER_ID = 1L;

    // MONTHLY SUMMARY
    @GetMapping("/monthly")
    public ResponseEntity<MonthlyExpenseSummaryResponse> getMonthlySummary(
            @RequestParam int year,
            @RequestParam int month,
            @RequestParam String currency) {

        return ResponseEntity.ok(
                analyticsService.getMonthlySummary(
                        USER_ID, year, month, currency)
        );
    }

    // CATEGORY-WISE SUMMARY
    @GetMapping("/categories")
    public ResponseEntity<List<CategoryExpenseSummaryResponse>> getCategorySummary(
            @RequestParam int year,
            @RequestParam int month,
            @RequestParam String currency) {

        return ResponseEntity.ok(
                analyticsService.getCategorySummary(
                        USER_ID, year, month, currency)
        );
    }

    // COMBINED ANALYTICS
    @GetMapping
    public ResponseEntity<ExpenseAnalyticsResponse> getExpenseAnalytics(
            @RequestParam int year,
            @RequestParam int month,
            @RequestParam String currency) {

        return ResponseEntity.ok(
                analyticsService.getExpenseAnalytics(
                        USER_ID, year, month, currency)
        );
    }

    // MONTHLY SPENDING TRENDS
    @GetMapping("/trends")
    public ResponseEntity<List<MonthlySpendingTrendResponse>> getMonthlySpendingTrends(
            @RequestParam int year,
            @RequestParam String currency) {

        return ResponseEntity.ok(
                analyticsService.getMonthlySpendingTrends(
                        USER_ID, year, currency)
        );
    }

    // BUDGET EXPENSE SUMMARY
    @GetMapping("/budgets/{budgetId}")
    public ResponseEntity<BudgetExpenseSummaryResponse> getBudgetExpenseSummary(
            @PathVariable Long budgetId) {

        return ResponseEntity.ok(
                analyticsService.getBudgetExpenseSummary(
                        USER_ID, budgetId)
        );
    }

    // BUDGET CATEGORY SPENDING
    @GetMapping("/budgets/{budgetId}/categories")
    public ResponseEntity<List<BudgetCategorySpendingResponse>> getBudgetCategorySpending(
            @PathVariable Long budgetId) {

        return ResponseEntity.ok(
                analyticsService.getBudgetCategorySpending(
                        USER_ID, budgetId)
        );
    }
}
