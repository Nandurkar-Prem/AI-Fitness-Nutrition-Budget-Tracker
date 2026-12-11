
package com.prem.fitnessbudget.expense.service;

import java.util.List;

import com.prem.fitnessbudget.expense.dto.request.CreateExpenseRequest;
import com.prem.fitnessbudget.expense.dto.request.ExpenseFilterRequest;
import com.prem.fitnessbudget.expense.dto.request.UpdateExpenseRequest;
import com.prem.fitnessbudget.expense.dto.response.ExpenseResponse;

public interface ExpenseService {

    // Create an expense
    ExpenseResponse createExpense(
            Long userId,
            CreateExpenseRequest request
    );

    // Get expense by ID
    ExpenseResponse getExpenseById(
            Long userId,
            Long expenseId
    );

    // Get all expenses
    List<ExpenseResponse> getAllExpenses(Long userId);

    // Filter expenses
    List<ExpenseResponse> filterExpenses(
            Long userId,
            ExpenseFilterRequest request
    );

    // Update an expense
    ExpenseResponse updateExpense(
            Long userId,
            Long expenseId,
            UpdateExpenseRequest request
    );

    // Delete an expense
    void deleteExpense(
            Long userId,
            Long expenseId
    );
}
