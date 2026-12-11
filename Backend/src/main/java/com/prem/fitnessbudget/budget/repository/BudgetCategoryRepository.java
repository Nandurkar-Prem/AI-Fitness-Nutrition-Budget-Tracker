
package com.prem.fitnessbudget.budget.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.prem.fitnessbudget.budget.entity.BudgetCategory;
import com.prem.fitnessbudget.budget.enums.BudgetCategoryType;

public interface BudgetCategoryRepository
        extends JpaRepository<BudgetCategory, Long> {

    // Retrieve all categories belonging to a budget
    List<BudgetCategory> findAllByBudgetId(Long budgetId);

    // Retrieve a specific category within a budget
    Optional<BudgetCategory> findByBudgetIdAndCategory(
            Long budgetId,
            BudgetCategoryType category
    );

    // Check whether a category already exists in a budget
    boolean existsByBudgetIdAndCategory(
            Long budgetId,
            BudgetCategoryType category
    );

    // Delete a category from a budget
    void deleteByBudgetIdAndCategory(
            Long budgetId,
            BudgetCategoryType category
    );
}
