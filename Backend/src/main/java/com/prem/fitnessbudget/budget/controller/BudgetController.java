package com.prem.fitnessbudget.budget.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.prem.fitnessbudget.budget.dto.request.BudgetCategoryRequest;
import com.prem.fitnessbudget.budget.dto.request.CreateBudgetRequest;
import com.prem.fitnessbudget.budget.dto.request.UpdateBudgetRequest;
import com.prem.fitnessbudget.budget.dto.response.BudgetCategoryResponse;
import com.prem.fitnessbudget.budget.dto.response.BudgetResponse;
import com.prem.fitnessbudget.budget.enums.BudgetCategoryType;
import com.prem.fitnessbudget.budget.service.BudgetService;
import com.prem.fitnessbudget.security.SecurityUtils;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('USER', 'ADMIN')")
public class BudgetController {

    private final BudgetService budgetService;
    private final SecurityUtils securityUtils;

    @PostMapping
    public ResponseEntity<BudgetResponse> createBudget(
            @Valid @RequestBody CreateBudgetRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        BudgetResponse response =
                budgetService.createBudget(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<BudgetResponse>> getAllBudgets() {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                budgetService.getAllBudgets(userId)
        );
    }

    @GetMapping("/active")
    public ResponseEntity<List<BudgetResponse>> getActiveBudgets() {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                budgetService.getActiveBudgets(userId)
        );
    }

    @GetMapping("/date-range")
    public ResponseEntity<List<BudgetResponse>> getBudgetsByDateRange(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                budgetService.getBudgetsByDateRange(
                        userId, startDate, endDate
                )
        );
    }

    @GetMapping("/{budgetId}")
    public ResponseEntity<BudgetResponse> getBudgetById(
            @PathVariable Long budgetId) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                budgetService.getBudgetById(userId, budgetId)
        );
    }

    @PutMapping("/{budgetId}")
    public ResponseEntity<BudgetResponse> updateBudget(
            @PathVariable Long budgetId,
            @Valid @RequestBody UpdateBudgetRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                budgetService.updateBudget(userId, budgetId, request)
        );
    }

    @DeleteMapping("/{budgetId}")
    public ResponseEntity<Void> deactivateBudget(
            @PathVariable Long budgetId) {

        Long userId = securityUtils.getAuthenticatedUserId();

        budgetService.deactivateBudget(userId, budgetId);

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{budgetId}/categories")
    public ResponseEntity<BudgetCategoryResponse> addCategory(
            @PathVariable Long budgetId,
            @Valid @RequestBody BudgetCategoryRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        BudgetCategoryResponse response =
                budgetService.addCategory(userId, budgetId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{budgetId}/categories/{category}")
    public ResponseEntity<BudgetCategoryResponse> updateCategoryAllocation(
            @PathVariable Long budgetId,
            @PathVariable BudgetCategoryType category,
            @Valid @RequestBody BudgetCategoryRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                budgetService.updateCategoryAllocation(
                        userId, budgetId, category, request
                )
        );
    }

    @DeleteMapping("/{budgetId}/categories/{category}")
    public ResponseEntity<Void> removeCategory(
            @PathVariable Long budgetId,
            @PathVariable BudgetCategoryType category) {

        Long userId = securityUtils.getAuthenticatedUserId();

        budgetService.removeCategory(userId, budgetId, category);

        return ResponseEntity.noContent().build();
    }
}