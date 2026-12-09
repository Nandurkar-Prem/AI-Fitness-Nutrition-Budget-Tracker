
package com.prem.fitnessbudget.meal.controller;

import com.prem.fitnessbudget.meal.dto.request.MealRequest;
import com.prem.fitnessbudget.meal.dto.response.MealResponse;
import com.prem.fitnessbudget.meal.enums.MealType;
import com.prem.fitnessbudget.meal.service.MealService;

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

    // CREATE MEAL
    @PostMapping
    public ResponseEntity<MealResponse> createMeal(
            @Valid @RequestBody MealRequest request
    ) {

        // Temporary user ID until Spring Security integration.
        Long userId = 1L;

        MealResponse response = mealService.createMeal(userId, request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // GET ALL MEALS
    @GetMapping
    public ResponseEntity<List<MealResponse>> getAllMeals() {

        Long userId = 1L;

        return ResponseEntity.ok(
                mealService.getAllMeals(userId)
        );
    }

    // GET MEAL BY ID
    @GetMapping("/{mealId}")
    public ResponseEntity<MealResponse> getMealById(
            @PathVariable Long mealId
    ) {

        Long userId = 1L;

        return ResponseEntity.ok(
                mealService.getMealById(mealId, userId)
        );
    }

    // GET MEALS BY DATE
    @GetMapping("/date/{date}")
    public ResponseEntity<List<MealResponse>> getMealsByDate(
            @PathVariable LocalDate date
    ) {

        Long userId = 1L;

        return ResponseEntity.ok(
                mealService.getMealsByDate(userId, date)
        );
    }

    // GET MEALS BY DATE RANGE
    @GetMapping("/date-range")
    public ResponseEntity<List<MealResponse>> getMealsByDateRange(
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate
    ) {

        Long userId = 1L;

        return ResponseEntity.ok(
                mealService.getMealsByDateRange(
                        userId,
                        startDate,
                        endDate
                )
        );
    }

    // GET MEALS BY TYPE
    @GetMapping("/type/{mealType}")
    public ResponseEntity<List<MealResponse>> getMealsByType(
            @PathVariable MealType mealType
    ) {

        Long userId = 1L;

        return ResponseEntity.ok(
                mealService.getMealsByType(userId, mealType)
        );
    }

    // UPDATE MEAL
    @PutMapping("/{mealId}")
    public ResponseEntity<MealResponse> updateMeal(
            @PathVariable Long mealId,
            @Valid @RequestBody MealRequest request
    ) {

        Long userId = 1L;

        return ResponseEntity.ok(
                mealService.updateMeal(mealId, userId, request)
        );
    }

    // DELETE MEAL
    @DeleteMapping("/{mealId}")
    public ResponseEntity<Void> deleteMeal(
            @PathVariable Long mealId
    ) {

        Long userId = 1L;

        mealService.deleteMeal(mealId, userId);

        return ResponseEntity.noContent().build();
    }
}
