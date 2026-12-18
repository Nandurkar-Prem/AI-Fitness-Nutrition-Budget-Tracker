
package com.prem.fitnessbudget.expense.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prem.fitnessbudget.budget.entity.Budget;
import com.prem.fitnessbudget.budget.entity.BudgetCategory;
import com.prem.fitnessbudget.budget.repository.BudgetRepository;
import com.prem.fitnessbudget.expense.dto.response.BudgetCategorySpendingResponse;
import com.prem.fitnessbudget.expense.dto.response.BudgetExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.CategoryExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.ExpenseAnalyticsResponse;
import com.prem.fitnessbudget.expense.dto.response.MonthlyExpenseSummaryResponse;
import com.prem.fitnessbudget.expense.dto.response.MonthlySpendingTrendResponse;
import com.prem.fitnessbudget.expense.entity.Expense;
import com.prem.fitnessbudget.expense.enums.ExpenseCategoryType;
import com.prem.fitnessbudget.expense.repository.ExpenseRepository;
import com.prem.fitnessbudget.food.exceptions.BusinessValidationException;
import com.prem.fitnessbudget.food.exceptions.ResourceNotFoundException;
import com.prem.fitnessbudget.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ExpenseAnalyticsServiceImpl implements ExpenseAnalyticsService {

    private final ExpenseRepository expenseRepository;
    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;

    // MONTHLY SUMMARY
    @Override
    public MonthlyExpenseSummaryResponse getMonthlySummary(
            Long userId,
            int year,
            int month,
            String currency) {

        validateUser(userId);
        validatePeriod(year, month);
        validateCurrency(currency);

        List<Expense> expenses = getMonthlyExpenses(
                userId, year, month, currency);

        BigDecimal total = expenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long count = expenses.size();

        BigDecimal average = count == 0
                ? BigDecimal.ZERO
                : total.divide(BigDecimal.valueOf(count), 2,
                RoundingMode.HALF_UP);

        return MonthlyExpenseSummaryResponse.builder()
                .year(year)
                .month(month)
                .currency(currency)
                .totalExpenses(total)
                .totalTransactions(count)
                .averageExpense(average)
                .build();
    }

    // CATEGORY-WISE SUMMARY
    @Override
    public List<CategoryExpenseSummaryResponse> getCategorySummary(
            Long userId,
            int year,
            int month,
            String currency) {

        validateUser(userId);
        validatePeriod(year, month);
        validateCurrency(currency);

        List<Expense> expenses = getMonthlyExpenses(
                userId, year, month, currency);

        BigDecimal total = expenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<ExpenseCategoryType, BigDecimal> categoryTotals =
                new EnumMap<>(ExpenseCategoryType.class);

        Map<ExpenseCategoryType, Long> categoryCounts =
                new EnumMap<>(ExpenseCategoryType.class);

        for (Expense expense : expenses) {

            ExpenseCategoryType category = expense.getCategory();

            categoryTotals.merge(
                    category,
                    expense.getAmount(),
                    BigDecimal::add
            );

            categoryCounts.merge(category, 1L, Long::sum);
        }

        List<CategoryExpenseSummaryResponse> responses =
                new ArrayList<>();

        for (ExpenseCategoryType category : categoryTotals.keySet()) {

            BigDecimal amount = categoryTotals.get(category);

            BigDecimal percentage = total.compareTo(BigDecimal.ZERO) == 0
                    ? BigDecimal.ZERO
                    : amount.multiply(BigDecimal.valueOf(100))
                    .divide(total, 2, RoundingMode.HALF_UP);

            responses.add(CategoryExpenseSummaryResponse.builder()
                    .category(category)
                    .currency(currency)
                    .totalAmount(amount)
                    .transactionCount(categoryCounts.get(category))
                    .percentage(percentage)
                    .build());
        }

        return responses;
    }

    // COMBINED ANALYTICS
    @Override
    public ExpenseAnalyticsResponse getExpenseAnalytics(
            Long userId,
            int year,
            int month,
            String currency) {

        return ExpenseAnalyticsResponse.builder()
                .monthlySummary(getMonthlySummary(
                        userId, year, month, currency))
                .categorySummaries(getCategorySummary(
                        userId, year, month, currency))
                .build();
    }

    // MONTHLY SPENDING TRENDS
    @Override
    public List<MonthlySpendingTrendResponse> getMonthlySpendingTrends(
            Long userId,
            int year,
            String currency) {

        validateUser(userId);
        validateCurrency(currency);

        LocalDate startDate;
        LocalDate endDate;

        try {
            startDate = LocalDate.of(year, 1, 1);
            endDate = LocalDate.of(year, 12, 31);
        } catch (DateTimeException exception) {
            throw new BusinessValidationException(
                    "Invalid year: " + year);
        }

        List<Expense> expenses = expenseRepository
                .findAllByUserIdAndExpenseDateBetweenAndCurrencyOrderByExpenseDateDesc(
                        userId, startDate, endDate, currency);

        Map<Integer, BigDecimal> monthlyTotals = new java.util.HashMap<>();
        Map<Integer, Long> monthlyCounts = new java.util.HashMap<>();

        for (Expense expense : expenses) {

            int month = expense.getExpenseDate().getMonthValue();

            monthlyTotals.merge(
                    month,
                    expense.getAmount(),
                    BigDecimal::add
            );

            monthlyCounts.merge(month, 1L, Long::sum);
        }

        List<MonthlySpendingTrendResponse> responses =
                new ArrayList<>();

        // Return all 12 months, including months with zero spending.
        for (int month = 1; month <= 12; month++) {

            responses.add(MonthlySpendingTrendResponse.builder()
                    .year(year)
                    .month(month)
                    .currency(currency)
                    .totalAmount(monthlyTotals.getOrDefault(
                            month, BigDecimal.ZERO))
                    .transactionCount(monthlyCounts.getOrDefault(
                            month, 0L))
                    .build());
        }

        return responses;
    }

    // OVERALL BUDGET SUMMARY
    @Override
    public BudgetExpenseSummaryResponse getBudgetExpenseSummary(
            Long userId,
            Long budgetId) {

        validateUser(userId);

        Budget budget = getBudget(userId, budgetId);

        BigDecimal totalSpent =
                expenseRepository.getTotalSpentByBudgetIdAndUserId(
                        budgetId, userId);

        BigDecimal remaining = budget.getTotalAmount()
                .subtract(totalSpent);

        BigDecimal utilization = calculatePercentage(
                totalSpent, budget.getTotalAmount());

        return BudgetExpenseSummaryResponse.builder()
                .budgetId(budget.getId())
                .budgetName(budget.getName())
                .totalBudget(budget.getTotalAmount())
                .totalSpent(totalSpent)
                .remainingAmount(remaining)
                .utilizationPercentage(utilization)
                .exceeded(totalSpent.compareTo(
                        budget.getTotalAmount()) > 0)
                .currency(budget.getCurrency())
                .startDate(budget.getStartDate())
                .endDate(budget.getEndDate())
                .build();
    }

    // BUDGET CATEGORY SPENDING
    @Override
    public List<BudgetCategorySpendingResponse> getBudgetCategorySpending(
            Long userId,
            Long budgetId) {

        validateUser(userId);

        Budget budget = getBudget(userId, budgetId);

        List<BudgetCategorySpendingResponse> responses =
                new ArrayList<>();

        for (BudgetCategory budgetCategory : budget.getCategories()) {

            ExpenseCategoryType category;

            try {
                category = ExpenseCategoryType.valueOf(
                        budgetCategory.getCategory().name());
            } catch (IllegalArgumentException exception) {
                throw new BusinessValidationException(
                        "Unsupported budget category: "
                                + budgetCategory.getCategory());
            }

            BigDecimal allocated =
                    budgetCategory.getAllocatedAmount();

            BigDecimal spent =
                    expenseRepository.getTotalSpentByBudgetIdAndCategoryAndUserId(
                            budgetId, category, userId);

            BigDecimal remaining = allocated.subtract(spent);

            BigDecimal utilization = calculatePercentage(
                    spent, allocated);

            responses.add(BudgetCategorySpendingResponse.builder()
                    .category(category)
                    .allocatedAmount(allocated)
                    .spentAmount(spent)
                    .remainingAmount(remaining)
                    .utilizationPercentage(utilization)
                    .exceeded(spent.compareTo(allocated) > 0)
                    .currency(budget.getCurrency())
                    .build());
        }

        return responses;
    }

    // HELPER METHODS

    private List<Expense> getMonthlyExpenses(
            Long userId,
            int year,
            int month,
            String currency) {

        YearMonth yearMonth = YearMonth.of(year, month);

        return expenseRepository
                .findAllByUserIdAndExpenseDateBetweenAndCurrencyOrderByExpenseDateDesc(
                        userId,
                        yearMonth.atDay(1),
                        yearMonth.atEndOfMonth(),
                        currency);
    }

    private Budget getBudget(Long userId, Long budgetId) {

        return budgetRepository.findByIdAndUserId(budgetId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Budget not found with ID: " + budgetId));
    }

    private void validateUser(Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException(
                    "User not found with ID: " + userId);
        }
    }

    private void validatePeriod(int year, int month) {

        try {
            YearMonth.of(year, month);
        } catch (DateTimeException exception) {
            throw new BusinessValidationException(
                    "Invalid year or month");
        }
    }

    private void validateCurrency(String currency) {

        if (currency == null || !currency.matches("^[A-Z]{3}$")) {
            throw new BusinessValidationException(
                    "Currency must be a valid 3-letter uppercase code");
        }
    }

    private BigDecimal calculatePercentage(
            BigDecimal amount,
            BigDecimal total) {

        if (total.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }

        return amount.multiply(BigDecimal.valueOf(100))
                .divide(total, 2, RoundingMode.HALF_UP);
    }
}
