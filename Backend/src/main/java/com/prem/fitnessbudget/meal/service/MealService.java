
package com.prem.fitnessbudget.meal.service;

import com.prem.fitnessbudget.meal.dto.request.MealRequest;
import com.prem.fitnessbudget.meal.dto.response.MealResponse;
import com.prem.fitnessbudget.meal.enums.MealType;

import java.time.LocalDate;
import java.util.List;

public interface MealService {

    // Create a new meal with its food items.
    MealResponse createMeal(Long userId, MealRequest request);

    // Retrieve a specific meal belonging to a user.
    MealResponse getMealById(Long mealId, Long userId);

    // Retrieve all meals belonging to a user.
    List<MealResponse> getAllMeals(Long userId);

    // Retrieve meals for a particular date.
    List<MealResponse> getMealsByDate(Long userId, LocalDate mealDate);

    // Retrieve meals within a date range.
    List<MealResponse> getMealsByDateRange(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Retrieve meals by meal type.
    List<MealResponse> getMealsByType(Long userId, MealType mealType);

    // Update an existing meal and its food items.
    MealResponse updateMeal(
            Long mealId,
            Long userId,
            MealRequest request
    );

    // Delete a meal belonging to a user.
    void deleteMeal(Long mealId, Long userId);
}
