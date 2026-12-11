
package com.prem.fitnessbudget.budget.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Currency;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prem.fitnessbudget.budget.dto.request.BudgetCategoryRequest;
import com.prem.fitnessbudget.budget.dto.request.CreateBudgetRequest;
import com.prem.fitnessbudget.budget.dto.request.UpdateBudgetRequest;
import com.prem.fitnessbudget.budget.dto.response.BudgetCategoryResponse;
import com.prem.fitnessbudget.budget.dto.response.BudgetResponse;
import com.prem.fitnessbudget.budget.entity.Budget;
import com.prem.fitnessbudget.budget.entity.BudgetCategory;
import com.prem.fitnessbudget.budget.enums.BudgetCategoryType;
import com.prem.fitnessbudget.budget.repository.BudgetCategoryRepository;
import com.prem.fitnessbudget.budget.repository.BudgetRepository;
import com.prem.fitnessbudget.food.exceptions.BusinessValidationException;
import com.prem.fitnessbudget.food.exceptions.ResourceNotFoundException;
import com.prem.fitnessbudget.user.entity.User;
import com.prem.fitnessbudget.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;
    private final BudgetCategoryRepository budgetCategoryRepository;
    private final UserRepository userRepository;

    // --------------------------------------------------
    // CREATE BUDGET
    // --------------------------------------------------

    @Override
    public BudgetResponse createBudget(
            Long userId,
            CreateBudgetRequest request) {

        validateDates(request.startDate(), request.endDate());
        validateCurrency(request.currency());

        validateAllocationTotal(
                request.totalAmount(),
                request.categories()
        );

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with ID: " + userId
                        )
                );

        Budget budget = new Budget();

        budget.setUser(user);
        budget.setName(request.name());
        budget.setDescription(request.description());
        budget.setTotalAmount(request.totalAmount());
        budget.setCurrency(request.currency());
        budget.setBudgetPeriod(request.budgetPeriod());
        budget.setStartDate(request.startDate());
        budget.setEndDate(request.endDate());
        budget.setActive(true);

        if (request.categories() != null) {

            for (BudgetCategoryRequest categoryRequest : request.categories()) {

                BudgetCategory category = new BudgetCategory();

                category.setCategory(categoryRequest.category());
                category.setAllocatedAmount(categoryRequest.allocatedAmount());

                budget.addCategory(category);
            }
        }

        Budget savedBudget = budgetRepository.save(budget);

        return mapToBudgetResponse(savedBudget);
    }

    // --------------------------------------------------
    // GET BUDGET BY ID
    // --------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public BudgetResponse getBudgetById(Long userId, Long budgetId) {

        Budget budget = getOwnedBudget(userId, budgetId);

        return mapToBudgetResponse(budget);
    }

    // --------------------------------------------------
    // GET ALL BUDGETS
    // --------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public List<BudgetResponse> getAllBudgets(Long userId) {

        return budgetRepository.findAllByUserId(userId)
                .stream()
                .map(this::mapToBudgetResponse)
                .toList();
    }

    // --------------------------------------------------
    // GET ACTIVE BUDGETS
    // --------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public List<BudgetResponse> getActiveBudgets(Long userId) {

        return budgetRepository.findAllByUserIdAndActiveTrue(userId)
                .stream()
                .map(this::mapToBudgetResponse)
                .toList();
    }

    // --------------------------------------------------
    // GET BUDGETS BY DATE RANGE
    // --------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public List<BudgetResponse> getBudgetsByDateRange(
            Long userId,
            LocalDate startDate,
            LocalDate endDate) {

        validateDates(startDate, endDate);

        return budgetRepository
                .findAllByUserIdAndActiveTrueAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        userId,
                        endDate,
                        startDate
                )
                .stream()
                .map(this::mapToBudgetResponse)
                .toList();
    }

    // --------------------------------------------------
    // UPDATE BUDGET
    // --------------------------------------------------

    @Override
    public BudgetResponse updateBudget(
            Long userId,
            Long budgetId,
            UpdateBudgetRequest request) {

        Budget budget = getOwnedBudget(userId, budgetId);

        validateActiveBudget(budget);
        validateDates(request.startDate(), request.endDate());
        validateCurrency(request.currency());

        BigDecimal allocatedAmount = calculateTotalAllocated(budget);

        if (allocatedAmount.compareTo(request.totalAmount()) > 0) {
            throw new BusinessValidationException(
                    "Updated budget amount cannot be less than existing category allocations"
            );
        }

        budget.setName(request.name());
        budget.setDescription(request.description());
        budget.setTotalAmount(request.totalAmount());
        budget.setCurrency(request.currency());
        budget.setBudgetPeriod(request.budgetPeriod());
        budget.setStartDate(request.startDate());
        budget.setEndDate(request.endDate());

        return mapToBudgetResponse(budgetRepository.save(budget));
    }

    // --------------------------------------------------
    // DEACTIVATE BUDGET
    // --------------------------------------------------

    @Override
    public void deactivateBudget(Long userId, Long budgetId) {

        Budget budget = getOwnedBudget(userId, budgetId);

        if (!budget.isActive()) {
            throw new IllegalStateException(
                    "Budget is already inactive"
            );
        }

        budget.setActive(false);

        budgetRepository.save(budget);
    }

    // --------------------------------------------------
    // ADD CATEGORY
    // --------------------------------------------------

    @Override
    public BudgetCategoryResponse addCategory(
            Long userId,
            Long budgetId,
            BudgetCategoryRequest request) {

        Budget budget = getOwnedBudget(userId, budgetId);

        validateActiveBudget(budget);

        boolean exists = budget.getCategories()
                .stream()
                .anyMatch(category ->
                        category.getCategory() == request.category()
                );

        if (exists) {
            throw new BusinessValidationException(
                    "Category already exists in this budget"
            );
        }

        BigDecimal totalAllocated = calculateTotalAllocated(budget)
                .add(request.allocatedAmount());

        if (totalAllocated.compareTo(budget.getTotalAmount()) > 0) {
            throw new BusinessValidationException(
                    "Total category allocations cannot exceed the budget amount"
            );
        }

        BudgetCategory category = new BudgetCategory();

        category.setCategory(request.category());
        category.setAllocatedAmount(request.allocatedAmount());

        budget.addCategory(category);

        budgetRepository.save(budget);

        return mapToCategoryResponse(category);
    }

    // --------------------------------------------------
    // UPDATE CATEGORY ALLOCATION
    // --------------------------------------------------

    @Override
    public BudgetCategoryResponse updateCategoryAllocation(
            Long userId,
            Long budgetId,
            BudgetCategoryType categoryType,
            BudgetCategoryRequest request) {

        Budget budget = getOwnedBudget(userId, budgetId);

        validateActiveBudget(budget);

        if (request.category() != categoryType) {
            throw new BusinessValidationException(
                    "Request category must match the category in the URL"
            );
        }

        BudgetCategory category = budgetCategoryRepository
                .findByBudgetIdAndCategory(budgetId, categoryType)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Budget category not found: " + categoryType
                        )
                );

        BigDecimal updatedAllocation = calculateTotalAllocated(budget)
                .subtract(category.getAllocatedAmount())
                .add(request.allocatedAmount());

        if (updatedAllocation.compareTo(budget.getTotalAmount()) > 0) {
            throw new BusinessValidationException(
                    "Total category allocations cannot exceed the budget amount"
            );
        }

        category.setAllocatedAmount(request.allocatedAmount());

        budgetCategoryRepository.save(category);

        return mapToCategoryResponse(category);
    }

    // --------------------------------------------------
    // REMOVE CATEGORY
    // --------------------------------------------------

    @Override
    public void removeCategory(
            Long userId,
            Long budgetId,
            BudgetCategoryType categoryType) {

        Budget budget = getOwnedBudget(userId, budgetId);

        validateActiveBudget(budget);

        BudgetCategory category = budgetCategoryRepository
                .findByBudgetIdAndCategory(budgetId, categoryType)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Budget category not found: " + categoryType
                        )
                );

        budget.removeCategory(category);
    }

    // --------------------------------------------------
    // HELPER METHODS
    // --------------------------------------------------

    private Budget getOwnedBudget(Long userId, Long budgetId) {

        return budgetRepository.findByIdAndUserId(budgetId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Budget not found for the specified user"
                        )
                );
    }

    private void validateActiveBudget(Budget budget) {

        if (!budget.isActive()) {
            throw new IllegalStateException(
                    "Cannot modify an inactive budget"
            );
        }
    }

    private void validateDates(LocalDate startDate, LocalDate endDate) {

        if (startDate == null || endDate == null) {
            throw new BusinessValidationException(
                    "Start date and end date are required"
            );
        }

        if (startDate.isAfter(endDate)) {
            throw new BusinessValidationException(
                    "Start date cannot be after end date"
            );
        }
    }

    private void validateCurrency(String currencyCode) {

        try {
            if (currencyCode == null || currencyCode.isBlank()) {
                throw new IllegalArgumentException();
            }

            Currency.getInstance(currencyCode);

        } catch (IllegalArgumentException exception) {
            throw new BusinessValidationException(
                    "Invalid or unsupported currency code: " + currencyCode
            );
        }
    }

    private BigDecimal calculateTotalAllocated(Budget budget) {

        return budget.getCategories()
                .stream()
                .map(BudgetCategory::getAllocatedAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private void validateAllocationTotal(
            BigDecimal totalAmount,
            List<BudgetCategoryRequest> categories) {

        if (categories == null || categories.isEmpty()) {
            return;
        }

        validateDuplicateCategories(categories);

        BigDecimal totalAllocated = categories.stream()
                .map(BudgetCategoryRequest::allocatedAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (totalAllocated.compareTo(totalAmount) > 0) {
            throw new BusinessValidationException(
                    "Total category allocations cannot exceed the budget amount"
            );
        }
    }

    private void validateDuplicateCategories(
            List<BudgetCategoryRequest> categories) {

        long distinctCategories = categories.stream()
                .map(BudgetCategoryRequest::category)
                .distinct()
                .count();

        if (distinctCategories != categories.size()) {
            throw new BusinessValidationException(
                    "Duplicate budget categories are not allowed"
            );
        }
    }

    // --------------------------------------------------
    // DTO MAPPING
    // --------------------------------------------------

    private BudgetResponse mapToBudgetResponse(Budget budget) {

        List<BudgetCategoryResponse> categories = budget.getCategories()
                .stream()
                .map(this::mapToCategoryResponse)
                .toList();

        return new BudgetResponse(
                budget.getId(),
                budget.getUser().getId(),
                budget.getName(),
                budget.getDescription(),
                budget.getTotalAmount(),
                budget.getCurrency(),
                budget.getBudgetPeriod(),
                budget.getStartDate(),
                budget.getEndDate(),
                budget.isActive(),
                categories,
                budget.getCreatedAt(),
                budget.getUpdatedAt()
        );
    }

    private BudgetCategoryResponse mapToCategoryResponse(
            BudgetCategory category) {

        return new BudgetCategoryResponse(
                category.getId(),
                category.getCategory(),
                category.getAllocatedAmount()
        );
    }
}
