
package com.prem.fitnessbudget.budget.service;

import java.time.LocalDate;
import java.util.List;

import com.prem.fitnessbudget.budget.dto.request.BudgetCategoryRequest;
import com.prem.fitnessbudget.budget.dto.request.CreateBudgetRequest;
import com.prem.fitnessbudget.budget.dto.request.UpdateBudgetRequest;
import com.prem.fitnessbudget.budget.dto.response.BudgetCategoryResponse;
import com.prem.fitnessbudget.budget.dto.response.BudgetResponse;
import com.prem.fitnessbudget.budget.enums.BudgetCategoryType;

public interface BudgetService {

    // Create a new budget
    BudgetResponse createBudget(Long userId, CreateBudgetRequest request);

    // Retrieve a budget by ID
    BudgetResponse getBudgetById(Long userId, Long budgetId);

    // Retrieve all budgets belonging to a user
    List<BudgetResponse> getAllBudgets(Long userId);

    // Retrieve all active budgets belonging to a user
    List<BudgetResponse> getActiveBudgets(Long userId);

    // Retrieve budgets within a date range
    List<BudgetResponse> getBudgetsByDateRange(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Update an existing budget
    BudgetResponse updateBudget(
            Long userId,
            Long budgetId,
            UpdateBudgetRequest request
    );

    // Deactivate a budget
    void deactivateBudget(Long userId, Long budgetId);

    // Add a category allocation to a budget
    BudgetCategoryResponse addCategory(
            Long userId,
            Long budgetId,
            BudgetCategoryRequest request
    );

    // Update an existing category allocation
    BudgetCategoryResponse updateCategoryAllocation(
            Long userId,
            Long budgetId,
            BudgetCategoryType category,
            BudgetCategoryRequest request
    );

    // Remove a category allocation from a budget
    void removeCategory(
            Long userId,
            Long budgetId,
            BudgetCategoryType category
    );

}
