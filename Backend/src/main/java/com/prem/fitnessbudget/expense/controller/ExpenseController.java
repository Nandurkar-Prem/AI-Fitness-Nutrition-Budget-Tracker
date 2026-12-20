package com.prem.fitnessbudget.expense.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.prem.fitnessbudget.expense.dto.request.CreateExpenseRequest;
import com.prem.fitnessbudget.expense.dto.request.ExpenseFilterRequest;
import com.prem.fitnessbudget.expense.dto.request.UpdateExpenseRequest;
import com.prem.fitnessbudget.expense.dto.response.ExpenseResponse;
import com.prem.fitnessbudget.expense.service.ExpenseService;
import com.prem.fitnessbudget.security.SecurityUtils;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('USER', 'ADMIN')")
public class ExpenseController {

    private final ExpenseService expenseService;
    private final SecurityUtils securityUtils;

    // CREATE EXPENSE
    @PostMapping
    public ResponseEntity<ExpenseResponse> createExpense(
            @Valid @RequestBody CreateExpenseRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        ExpenseResponse response =
                expenseService.createExpense(userId, request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // GET EXPENSE BY ID
    @GetMapping("/{expenseId}")
    public ResponseEntity<ExpenseResponse> getExpenseById(
            @PathVariable Long expenseId) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                expenseService.getExpenseById(userId, expenseId)
        );
    }

    // GET ALL EXPENSES
    @GetMapping
    public ResponseEntity<List<ExpenseResponse>> getAllExpenses() {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                expenseService.getAllExpenses(userId)
        );
    }

    // FILTER EXPENSES
    @GetMapping("/filter")
    public ResponseEntity<List<ExpenseResponse>> filterExpenses(
            @ModelAttribute ExpenseFilterRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                expenseService.filterExpenses(userId, request)
        );
    }

    // UPDATE EXPENSE
    @PutMapping("/{expenseId}")
    public ResponseEntity<ExpenseResponse> updateExpense(
            @PathVariable Long expenseId,
            @Valid @RequestBody UpdateExpenseRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                expenseService.updateExpense(userId, expenseId, request)
        );
    }

    // DELETE EXPENSE
    @DeleteMapping("/{expenseId}")
    public ResponseEntity<Void> deleteExpense(
            @PathVariable Long expenseId) {

        Long userId = securityUtils.getAuthenticatedUserId();

        expenseService.deleteExpense(userId, expenseId);

        return ResponseEntity.noContent().build();
    }
}