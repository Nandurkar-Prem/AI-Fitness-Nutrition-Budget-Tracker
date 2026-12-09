
package com.prem.fitnessbudget.meal.repository;

import com.prem.fitnessbudget.meal.entity.Meal;
import com.prem.fitnessbudget.meal.enums.MealType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MealRepository extends JpaRepository<Meal, Long> {

    // Retrieve all meals belonging to a particular user.
    List<Meal> findAllByUserId(Long userId);

    // Retrieve a specific meal belonging to a particular user.
    Optional<Meal> findByIdAndUserId(Long mealId, Long userId);

    // Retrieve meals recorded on a particular date.
    List<Meal> findAllByUserIdAndMealDate(Long userId, LocalDate mealDate);

    // Retrieve meals within a date range.
    List<Meal> findAllByUserIdAndMealDateBetween(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Retrieve meals belonging to a user by meal type.
    List<Meal> findAllByUserIdAndMealType(
            Long userId,
            MealType mealType
    );

    // Check whether a meal belongs to a particular user.
    boolean existsByIdAndUserId(Long mealId, Long userId);

}
