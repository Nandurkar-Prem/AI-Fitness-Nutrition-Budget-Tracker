
package com.prem.fitnessbudget.budget.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.prem.fitnessbudget.budget.dto.request.BudgetCategoryRequest;
import com.prem.fitnessbudget.budget.dto.request.CreateBudgetRequest;
import com.prem.fitnessbudget.budget.dto.request.UpdateBudgetRequest;
import com.prem.fitnessbudget.budget.dto.response.BudgetCategoryResponse;
import com.prem.fitnessbudget.budget.dto.response.BudgetResponse;
import com.prem.fitnessbudget.budget.enums.BudgetCategoryType;
import com.prem.fitnessbudget.budget.service.BudgetService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    // Temporary user ID until JWT authentication is implemented
    private static final Long USER_ID = 1L;

    // --------------------------------------------------
    // CREATE BUDGET
    // --------------------------------------------------

    @PostMapping
    public ResponseEntity<BudgetResponse> createBudget(
            @Valid @RequestBody CreateBudgetRequest request) {

        BudgetResponse response =
                budgetService.createBudget(USER_ID, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // --------------------------------------------------
    // GET ALL BUDGETS
    // --------------------------------------------------

    @GetMapping
    public ResponseEntity<List<BudgetResponse>> getAllBudgets() {

        return ResponseEntity.ok(
                budgetService.getAllBudgets(USER_ID)
        );
    }

    // --------------------------------------------------
    // GET ACTIVE BUDGETS
    // --------------------------------------------------

    @GetMapping("/active")
    public ResponseEntity<List<BudgetResponse>> getActiveBudgets() {

        return ResponseEntity.ok(
                budgetService.getActiveBudgets(USER_ID)
        );
    }

    // --------------------------------------------------
    // GET BUDGETS BY DATE RANGE
    // --------------------------------------------------

    @GetMapping("/date-range")
    public ResponseEntity<List<BudgetResponse>> getBudgetsByDateRange(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        return ResponseEntity.ok(
                budgetService.getBudgetsByDateRange(
                        USER_ID,
                        startDate,
                        endDate
                )
        );
    }

    // --------------------------------------------------
    // GET BUDGET BY ID
    // --------------------------------------------------

    @GetMapping("/{budgetId}")
    public ResponseEntity<BudgetResponse> getBudgetById(
            @PathVariable Long budgetId) {

        return ResponseEntity.ok(
                budgetService.getBudgetById(USER_ID, budgetId)
        );
    }

    // --------------------------------------------------
    // UPDATE BUDGET
    // --------------------------------------------------

    @PutMapping("/{budgetId}")
    public ResponseEntity<BudgetResponse> updateBudget(
            @PathVariable Long budgetId,
            @Valid @RequestBody UpdateBudgetRequest request) {

        return ResponseEntity.ok(
                budgetService.updateBudget(
                        USER_ID,
                        budgetId,
                        request
                )
        );
    }

    // --------------------------------------------------
    // DEACTIVATE BUDGET
    // --------------------------------------------------

    @DeleteMapping("/{budgetId}")
    public ResponseEntity<Void> deactivateBudget(
            @PathVariable Long budgetId) {

        budgetService.deactivateBudget(USER_ID, budgetId);

        return ResponseEntity.noContent().build();
    }

    // --------------------------------------------------
    // ADD CATEGORY
    // --------------------------------------------------

    @PostMapping("/{budgetId}/categories")
    public ResponseEntity<BudgetCategoryResponse> addCategory(
            @PathVariable Long budgetId,
            @Valid @RequestBody BudgetCategoryRequest request) {

        BudgetCategoryResponse response =
                budgetService.addCategory(
                        USER_ID,
                        budgetId,
                        request
                );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // --------------------------------------------------
    // UPDATE CATEGORY ALLOCATION
    // --------------------------------------------------

    @PutMapping("/{budgetId}/categories/{category}")
    public ResponseEntity<BudgetCategoryResponse> updateCategoryAllocation(
            @PathVariable Long budgetId,
            @PathVariable BudgetCategoryType category,
            @Valid @RequestBody BudgetCategoryRequest request) {

        return ResponseEntity.ok(
                budgetService.updateCategoryAllocation(
                        USER_ID,
                        budgetId,
                        category,
                        request
                )
        );
    }

    // --------------------------------------------------
    // REMOVE CATEGORY
    // --------------------------------------------------

    @DeleteMapping("/{budgetId}/categories/{category}")
    public ResponseEntity<Void> removeCategory(
            @PathVariable Long budgetId,
            @PathVariable BudgetCategoryType category) {

        budgetService.removeCategory(
                USER_ID,
                budgetId,
                category
        );

        return ResponseEntity.noContent().build();
    }
}
