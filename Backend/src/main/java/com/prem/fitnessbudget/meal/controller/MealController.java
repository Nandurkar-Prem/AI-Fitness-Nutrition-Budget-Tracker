
package com.prem.fitnessbudget.meal.controller;

import com.prem.fitnessbudget.meal.dto.request.MealRequest;
import com.prem.fitnessbudget.meal.dto.response.MealResponse;
import com.prem.fitnessbudget.meal.enums.MealType;
import com.prem.fitnessbudget.meal.service.MealService;
import com.prem.fitnessbudget.security.SecurityUtils;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/meals")
@RequiredArgsConstructor
public class MealController {

    private final MealService mealService;
    private final SecurityUtils securityUtils;

    @PostMapping
    public ResponseEntity<MealResponse> createMeal(
            @Valid @RequestBody MealRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        MealResponse response = mealService.createMeal(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<MealResponse>> getAllMeals() {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(mealService.getAllMeals(userId));
    }

    @GetMapping("/{mealId}")
    public ResponseEntity<MealResponse> getMealById(
            @PathVariable Long mealId) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                mealService.getMealById(mealId, userId)
        );
    }

    @GetMapping("/date/{date}")
    public ResponseEntity<List<MealResponse>> getMealsByDate(
            @PathVariable LocalDate date) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                mealService.getMealsByDate(userId, date)
        );
    }

    @GetMapping("/date-range")
    public ResponseEntity<List<MealResponse>> getMealsByDateRange(
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                mealService.getMealsByDateRange(userId, startDate, endDate)
        );
    }

    @GetMapping("/type/{mealType}")
    public ResponseEntity<List<MealResponse>> getMealsByType(
            @PathVariable MealType mealType) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                mealService.getMealsByType(userId, mealType)
        );
    }

    @PutMapping("/{mealId}")
    public ResponseEntity<MealResponse> updateMeal(
            @PathVariable Long mealId,
            @Valid @RequestBody MealRequest request) {

        Long userId = securityUtils.getAuthenticatedUserId();

        return ResponseEntity.ok(
                mealService.updateMeal(mealId, userId, request)
        );
    }

    @DeleteMapping("/{mealId}")
    public ResponseEntity<Void> deleteMeal(
            @PathVariable Long mealId) {

        Long userId = securityUtils.getAuthenticatedUserId();

        mealService.deleteMeal(mealId, userId);

        return ResponseEntity.noContent().build();
    }
}
