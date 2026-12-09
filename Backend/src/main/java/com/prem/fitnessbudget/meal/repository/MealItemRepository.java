
package com.prem.fitnessbudget.meal.repository;

import com.prem.fitnessbudget.meal.entity.MealItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MealItemRepository extends JpaRepository<MealItem, Long> {

    // Retrieve all food items belonging to a meal.
    List<MealItem> findAllByMealId(Long mealId);

    // Retrieve a specific food item belonging to a meal.
    Optional<MealItem> findByIdAndMealId(Long mealItemId, Long mealId);

    // Check whether a food item exists inside a meal.
    boolean existsByIdAndMealId(Long mealItemId, Long mealId);

    // Count the number of food items in a meal.
    long countByMealId(Long mealId);

    // Delete a specific food item from a meal.
    void deleteByIdAndMealId(Long mealItemId, Long mealId);

}
