
package com.prem.fitnessbudget.expense.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.prem.fitnessbudget.expense.dto.request.CreateExpenseRequest;
import com.prem.fitnessbudget.expense.dto.request.ExpenseFilterRequest;
import com.prem.fitnessbudget.expense.dto.request.UpdateExpenseRequest;
import com.prem.fitnessbudget.expense.dto.response.ExpenseResponse;
import com.prem.fitnessbudget.expense.service.ExpenseService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    // Temporary user ID until JWT integration
    private static final Long USER_ID = 1L;

    // CREATE EXPENSE
    @PostMapping
    public ResponseEntity<ExpenseResponse> createExpense(
            @Valid @RequestBody CreateExpenseRequest request) {

        ExpenseResponse response =
                expenseService.createExpense(USER_ID, request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // GET EXPENSE BY ID
    @GetMapping("/{expenseId}")
    public ResponseEntity<ExpenseResponse> getExpenseById(
            @PathVariable Long expenseId) {

        return ResponseEntity.ok(
                expenseService.getExpenseById(USER_ID, expenseId)
        );
    }

    // GET ALL EXPENSES
    @GetMapping
    public ResponseEntity<List<ExpenseResponse>> getAllExpenses() {

        return ResponseEntity.ok(
                expenseService.getAllExpenses(USER_ID)
        );
    }

    // FILTER EXPENSES
    @GetMapping("/filter")
    public ResponseEntity<List<ExpenseResponse>> filterExpenses(
            @ModelAttribute ExpenseFilterRequest request) {

        return ResponseEntity.ok(
                expenseService.filterExpenses(USER_ID, request)
        );
    }

    // UPDATE EXPENSE
    @PutMapping("/{expenseId}")
    public ResponseEntity<ExpenseResponse> updateExpense(
            @PathVariable Long expenseId,
            @Valid @RequestBody UpdateExpenseRequest request) {

        return ResponseEntity.ok(
                expenseService.updateExpense(
                        USER_ID, expenseId, request)
        );
    }

    // DELETE EXPENSE
    @DeleteMapping("/{expenseId}")
    public ResponseEntity<Void> deleteExpense(
            @PathVariable Long expenseId) {

        expenseService.deleteExpense(USER_ID, expenseId);

        return ResponseEntity.noContent().build();
    }
}
