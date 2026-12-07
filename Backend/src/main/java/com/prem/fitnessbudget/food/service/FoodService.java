
package com.prem.fitnessbudget.food.service;

import java.util.List;

import com.prem.fitnessbudget.food.dto.FoodRequest;
import com.prem.fitnessbudget.food.dto.FoodResponse;

public interface FoodService {

    FoodResponse createFood(FoodRequest request);

    FoodResponse getFoodById(Long id);

    List<FoodResponse> getAllFoods();

    FoodResponse updateFood(Long id, FoodRequest request);

    void deactivateFood(Long id);
}
