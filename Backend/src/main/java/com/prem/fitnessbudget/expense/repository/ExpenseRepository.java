
package com.prem.fitnessbudget.expense.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.prem.fitnessbudget.expense.entity.Expense;
import com.prem.fitnessbudget.expense.enums.ExpenseCategoryType;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    // Ownership checks
    Optional<Expense> findByIdAndUserId(Long expenseId, Long userId);

    // Retrieve expenses
    List<Expense> findAllByUserIdOrderByExpenseDateDesc(Long userId);

    // Date-based filtering
    List<Expense> findAllByUserIdAndExpenseDateBetweenOrderByExpenseDateDesc(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Category-based filtering
    List<Expense> findAllByUserIdAndCategoryOrderByExpenseDateDesc(
            Long userId,
            ExpenseCategoryType category
    );

    // Budget-linked expenses
    List<Expense> findAllByBudgetIdOrderByExpenseDateDesc(Long budgetId);

    // Check whether a budget category has linked expenses
    boolean existsByBudgetIdAndCategory(
            Long budgetId,
            ExpenseCategoryType category
    );

    // Total spending under a user's budget
    @Query("""
        SELECT COALESCE(SUM(e.amount), 0)
        FROM Expense e
        WHERE e.budget.id = :budgetId
        AND e.user.id = :userId
        """)
    BigDecimal getTotalSpentByBudgetIdAndUserId(
            @Param("budgetId") Long budgetId,
            @Param("userId") Long userId
    );

    // Category-wise spending under a user's budget
    @Query("""
        SELECT COALESCE(SUM(e.amount), 0)
        FROM Expense e
        WHERE e.budget.id = :budgetId
        AND e.user.id = :userId
        AND e.category = :category
        """)
    BigDecimal getTotalSpentByBudgetIdAndCategoryAndUserId(
            @Param("budgetId") Long budgetId,
            @Param("category") ExpenseCategoryType category,
            @Param("userId") Long userId
    );


    List<Expense> findAllByUserIdAndExpenseDateBetweenAndCurrencyOrderByExpenseDateDesc(
            Long userId,
            LocalDate startDate,
            LocalDate endDate,
            String currency
    );
}
