
package com.prem.fitnessbudget.food.service;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prem.fitnessbudget.food.dto.FoodRequest;
import com.prem.fitnessbudget.food.dto.FoodResponse;
import com.prem.fitnessbudget.food.entity.Food;
import com.prem.fitnessbudget.food.exceptions.FoodNotFoundException;
import com.prem.fitnessbudget.food.repository.FoodRepository;
import com.prem.fitnessbudget.food.service.FoodService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class FoodServiceImpl implements FoodService {

    private final FoodRepository foodRepository;

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public FoodResponse createFood(FoodRequest request) {

        Food food = new Food();

        food.setName(request.getName());
        food.setDescription(request.getDescription());
        food.setCategory(request.getCategory());
        food.setNutritionBasisQuantity(request.getNutritionBasisQuantity());
        food.setNutritionBasisUnit(request.getNutritionBasisUnit());
        food.setCalories(request.getCalories());
        food.setProtein(request.getProtein());
        food.setCarbohydrates(request.getCarbohydrates());
        food.setFats(request.getFats());
        food.setFiber(request.getFiber());
        food.setDietaryType(request.getDietaryType());
        food.setActive(true);

        Food savedFood = foodRepository.save(food);

        return mapToResponse(savedFood);
    }

    @Override
    @Transactional(readOnly = true)
    public FoodResponse getFoodById(Long id) {

        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(
                        "Food not found with id: " + id));

        return mapToResponse(food);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FoodResponse> getAllFoods() {

        return foodRepository.findByActiveTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public FoodResponse updateFood(Long id, FoodRequest request) {

        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(
                        "Food not found with id: " + id));

        food.setName(request.getName());
        food.setDescription(request.getDescription());
        food.setCategory(request.getCategory());
        food.setNutritionBasisQuantity(request.getNutritionBasisQuantity());
        food.setNutritionBasisUnit(request.getNutritionBasisUnit());
        food.setCalories(request.getCalories());
        food.setProtein(request.getProtein());
        food.setCarbohydrates(request.getCarbohydrates());
        food.setFats(request.getFats());
        food.setFiber(request.getFiber());
        food.setDietaryType(request.getDietaryType());

        Food updatedFood = foodRepository.save(food);

        return mapToResponse(updatedFood);
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public void deactivateFood(Long id) {

        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(
                        "Food not found with id: " + id));

        food.setActive(false);

        foodRepository.save(food);
    }

    private FoodResponse mapToResponse(Food food) {

        FoodResponse response = new FoodResponse();

        response.setId(food.getId());
        response.setName(food.getName());
        response.setDescription(food.getDescription());
        response.setCategory(food.getCategory());
        response.setNutritionBasisQuantity(food.getNutritionBasisQuantity());
        response.setNutritionBasisUnit(food.getNutritionBasisUnit());
        response.setCalories(food.getCalories());
        response.setProtein(food.getProtein());
        response.setCarbohydrates(food.getCarbohydrates());
        response.setFats(food.getFats());
        response.setFiber(food.getFiber());
        response.setDietaryType(food.getDietaryType());
        response.setActive(food.getActive());
        response.setCreatedAt(food.getCreatedAt());
        response.setUpdatedAt(food.getUpdatedAt());

        return response;
    }
}
