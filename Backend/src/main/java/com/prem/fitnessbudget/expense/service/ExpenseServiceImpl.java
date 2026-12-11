
package com.prem.fitnessbudget.expense.service;

import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prem.fitnessbudget.budget.entity.Budget;
import com.prem.fitnessbudget.budget.entity.BudgetCategory;
import com.prem.fitnessbudget.budget.enums.BudgetCategoryType;
import com.prem.fitnessbudget.budget.repository.BudgetCategoryRepository;
import com.prem.fitnessbudget.budget.repository.BudgetRepository;
import com.prem.fitnessbudget.expense.dto.request.CreateExpenseRequest;
import com.prem.fitnessbudget.expense.dto.request.ExpenseFilterRequest;
import com.prem.fitnessbudget.expense.dto.request.UpdateExpenseRequest;
import com.prem.fitnessbudget.expense.dto.response.ExpenseResponse;
import com.prem.fitnessbudget.expense.entity.Expense;
import com.prem.fitnessbudget.expense.enums.ExpenseCategoryType;
import com.prem.fitnessbudget.expense.repository.ExpenseRepository;
import com.prem.fitnessbudget.food.exceptions.BusinessValidationException;
import com.prem.fitnessbudget.food.exceptions.ResourceNotFoundException;
import com.prem.fitnessbudget.user.entity.User;
import com.prem.fitnessbudget.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class ExpenseServiceImpl implements ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final BudgetRepository budgetRepository;
    private final BudgetCategoryRepository budgetCategoryRepository;
    private final UserRepository userRepository;

    // CREATE EXPENSE
    @Override
    public ExpenseResponse createExpense(
            Long userId,
            CreateExpenseRequest request) {

        User user = getUser(userId);

        Expense expense = new Expense();

        expense.setUser(user);

        mapRequestToExpense(expense, request);

        return mapToResponse(expenseRepository.save(expense));
    }

    // GET EXPENSE BY ID
    @Override
    @Transactional(readOnly = true)
    public ExpenseResponse getExpenseById(
            Long userId,
            Long expenseId) {

        Expense expense = getExpense(userId, expenseId);

        return mapToResponse(expense);
    }

    // GET ALL EXPENSES
    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponse> getAllExpenses(Long userId) {

        validateUser(userId);

        return expenseRepository
                .findAllByUserIdOrderByExpenseDateDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // FILTER EXPENSES
    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponse> filterExpenses(
            Long userId,
            ExpenseFilterRequest request) {

        validateUser(userId);

        if (request.getStartDate() != null
                && request.getEndDate() != null
                && request.getStartDate().isAfter(request.getEndDate())) {

            throw new BusinessValidationException(
                    "Start date cannot be after end date");
        }

        return expenseRepository
                .findAllByUserIdOrderByExpenseDateDesc(userId)
                .stream()
                .filter(e -> request.getStartDate() == null
                        || !e.getExpenseDate().isBefore(request.getStartDate()))
                .filter(e -> request.getEndDate() == null
                        || !e.getExpenseDate().isAfter(request.getEndDate()))
                .filter(e -> request.getCategory() == null
                        || e.getCategory() == request.getCategory())
                .filter(e -> request.getBudgetId() == null
                        || (e.getBudget() != null
                        && Objects.equals(
                        e.getBudget().getId(),
                        request.getBudgetId())))
                .filter(e -> request.getCurrency() == null
                        || e.getCurrency().equals(request.getCurrency()))
                .map(this::mapToResponse)
                .toList();
    }

    // UPDATE EXPENSE
    @Override
    public ExpenseResponse updateExpense(
            Long userId,
            Long expenseId,
            UpdateExpenseRequest request) {

        Expense expense = getExpense(userId, expenseId);

        mapRequestToExpense(expense, request);

        return mapToResponse(expenseRepository.save(expense));
    }

    // DELETE EXPENSE
    @Override
    public void deleteExpense(Long userId, Long expenseId) {

        Expense expense = getExpense(userId, expenseId);

        expenseRepository.delete(expense);
    }

    // GET USER
    private User getUser(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with ID: " + userId));
    }

    private void validateUser(Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException(
                    "User not found with ID: " + userId);
        }
    }

    // GET EXPENSE WITH OWNERSHIP VALIDATION
    private Expense getExpense(Long userId, Long expenseId) {

        return expenseRepository.findByIdAndUserId(expenseId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Expense not found with ID: " + expenseId));
    }

    // MAP REQUEST TO ENTITY
    private void mapRequestToExpense(
            Expense expense,
            CreateExpenseRequest request) {

        expense.setCategory(request.getCategory());
        expense.setTitle(request.getTitle());
        expense.setDescription(request.getDescription());
        expense.setAmount(request.getAmount());
        expense.setCurrency(request.getCurrency());
        expense.setExpenseDate(request.getExpenseDate());
        expense.setMerchant(request.getMerchant());
        expense.setPaymentMethod(request.getPaymentMethod());

        assignBudget(expense, request.getBudgetId());
    }

    private void mapRequestToExpense(
            Expense expense,
            UpdateExpenseRequest request) {

        expense.setCategory(request.getCategory());
        expense.setTitle(request.getTitle());
        expense.setDescription(request.getDescription());
        expense.setAmount(request.getAmount());
        expense.setCurrency(request.getCurrency());
        expense.setExpenseDate(request.getExpenseDate());
        expense.setMerchant(request.getMerchant());
        expense.setPaymentMethod(request.getPaymentMethod());

        assignBudget(expense, request.getBudgetId());
    }

    // OPTIONAL BUDGET ASSOCIATION AND VALIDATION
    private void assignBudget(Expense expense, Long budgetId) {

        // Standalone expense
        if (budgetId == null) {
            expense.setBudget(null);
            return;
        }

        Long userId = expense.getUser().getId();

        Budget budget = budgetRepository
                .findByIdAndUserId(budgetId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Budget not found with ID: " + budgetId));

        if (!budget.isActive()) {
            throw new BusinessValidationException(
                    "Cannot add expenses to an inactive budget");
        }

        if (expense.getExpenseDate().isBefore(budget.getStartDate())
                || expense.getExpenseDate().isAfter(budget.getEndDate())) {

            throw new BusinessValidationException(
                    "Expense date must fall within the budget period");
        }

        if (!expense.getCurrency().equals(budget.getCurrency())) {
            throw new BusinessValidationException(
                    "Expense currency must match budget currency");
        }

        BudgetCategoryType budgetCategory;

        try {
            budgetCategory = BudgetCategoryType.valueOf(
                    expense.getCategory().name());
        } catch (IllegalArgumentException exception) {

            throw new BusinessValidationException(
                    "This expense category is not supported by fitness budgets");
        }

        BudgetCategory category = budgetCategoryRepository
                .findByBudgetIdAndCategory(budgetId, budgetCategory)
                .orElseThrow(() -> new BusinessValidationException(
                        "No allocation exists for category: "
                                + expense.getCategory()));

        expense.setBudget(budget);
    }

    // MAP ENTITY TO RESPONSE
    private ExpenseResponse mapToResponse(Expense expense) {

        return ExpenseResponse.builder()
                .id(expense.getId())
                .userId(expense.getUser().getId())
                .budgetId(expense.getBudget() != null
                        ? expense.getBudget().getId()
                        : null)
                .category(expense.getCategory())
                .title(expense.getTitle())
                .description(expense.getDescription())
                .amount(expense.getAmount())
                .currency(expense.getCurrency())
                .expenseDate(expense.getExpenseDate())
                .merchant(expense.getMerchant())
                .paymentMethod(expense.getPaymentMethod())
                .createdAt(expense.getCreatedAt())
                .updatedAt(expense.getUpdatedAt())
                .build();
    }
}
