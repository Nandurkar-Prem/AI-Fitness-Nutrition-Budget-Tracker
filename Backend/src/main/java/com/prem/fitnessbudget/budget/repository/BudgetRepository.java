
package com.prem.fitnessbudget.budget.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.prem.fitnessbudget.budget.entity.Budget;

public interface BudgetRepository extends JpaRepository<Budget, Long> {

    // Retrieve all budgets belonging to a user
    List<Budget> findAllByUserId(Long userId);

    // Retrieve active budgets belonging to a user
    List<Budget> findAllByUserIdAndActiveTrue(Long userId);

    // Retrieve a specific budget belonging to a user
    Optional<Budget> findByIdAndUserId(Long id, Long userId);

    // Check whether a budget belongs to a user
    boolean existsByIdAndUserId(Long id, Long userId);

    // Retrieve budgets within a date range
    List<Budget> findAllByUserIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            Long userId,
            LocalDate endDate,
            LocalDate startDate
    );

    // Retrieve active budgets within a date range
    List<Budget> findAllByUserIdAndActiveTrueAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            Long userId,
            LocalDate endDate,
            LocalDate startDate
    );
}
