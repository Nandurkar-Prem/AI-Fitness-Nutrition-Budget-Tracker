
package com.prem.fitnessbudget.food.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.prem.fitnessbudget.food.entity.Food;

import com.prem.fitnessbudget.food.enums.FoodCategory;

@Repository
public interface FoodRepository extends JpaRepository<Food, Long> {

    List<Food> findByActiveTrue();

    List<Food> findByCategoryAndActiveTrue(
            FoodCategory category);

    List<Food> findByNameContainingIgnoreCaseAndActiveTrue(
            String name);
}
