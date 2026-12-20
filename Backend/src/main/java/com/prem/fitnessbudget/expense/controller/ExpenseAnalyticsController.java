package com.prem.fitnessbudget.expense.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.prem.fitnessbudget.expense.dto.response.BudgetCategorySpendingResponse;
import com.prem.fitnessbudget.expense.dto.response.BudgetExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.CategoryExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.ExpenseAnalyticsResponse;
import com.prem.fitnessbudget.expense.dto.response.MonthlyExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.MonthlySpendingTrendResponse;
import com.prem.fitnessbudget.expense.service.ExpenseAnalyticsService;
import com.prem.fitnessbudget.security.SecurityUtils;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/expenses/analytics")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('USER', 'ADMIN')")
public class ExpenseAnalyticsController {

    private final ExpenseAnalyticsService analyticsService;
    private final SecurityUtils securityUtils;

    // MONTHLY SUMMARY
    @GetMapping("/monthly")
    public ResponseEntity<MonthlyExpenseSummaryResponse> getMonthlySummary(
            @RequestParam int year,
            @RequestParam int month,
            @RequestParam String currency) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                analyticsService.getMonthlySummary(
                        userId, year, month, currency)
        );
    }

    // CATEGORY-WISE SUMMARY
    @GetMapping("/categories")
    public ResponseEntity<List<CategoryExpenseSummaryResponse>> getCategorySummary(
            @RequestParam int year,
            @RequestParam int month,
            @RequestParam String currency) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                analyticsService.getCategorySummary(
                        userId, year, month, currency)
        );
    }

    // COMBINED ANALYTICS
    @GetMapping
    public ResponseEntity<ExpenseAnalyticsResponse> getExpenseAnalytics(
            @RequestParam int year,
            @RequestParam int month,
            @RequestParam String currency) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                analyticsService.getExpenseAnalytics(
                        userId, year, month, currency)
        );
    }

    // MONTHLY SPENDING TRENDS
    @GetMapping("/trends")
    public ResponseEntity<List<MonthlySpendingTrendResponse>> getMonthlySpendingTrends(
            @RequestParam int year,
            @RequestParam String currency) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                analyticsService.getMonthlySpendingTrends(
                        userId, year, currency)
        );
    }

    // BUDGET EXPENSE SUMMARY
    @GetMapping("/budgets/{budgetId}")
    public ResponseEntity<BudgetExpenseSummaryResponse> getBudgetExpenseSummary(
            @PathVariable Long budgetId) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                analyticsService.getBudgetExpenseSummary(
                        userId, budgetId)
        );
    }

    // BUDGET CATEGORY SPENDING
    @GetMapping("/budgets/{budgetId}/categories")
    public ResponseEntity<List<BudgetCategorySpendingResponse>> getBudgetCategorySpending(
            @PathVariable Long budgetId) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                analyticsService.getBudgetCategorySpending(
                        userId, budgetId)
        );
    }
}