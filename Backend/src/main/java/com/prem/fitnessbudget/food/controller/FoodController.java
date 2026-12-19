
package com.prem.fitnessbudget.food.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.prem.fitnessbudget.food.dto.FoodRequest;
import com.prem.fitnessbudget.food.dto.FoodResponse;
import com.prem.fitnessbudget.food.service.FoodService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/foods")
@RequiredArgsConstructor
public class FoodController {

    private final FoodService foodService;

    // Create a new food
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FoodResponse> createFood(
            @Valid @RequestBody FoodRequest request) {

        FoodResponse response = foodService.createFood(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get food by ID
    @GetMapping("/{id}")
    public ResponseEntity<FoodResponse> getFoodById(
            @PathVariable Long id) {

        return ResponseEntity.ok(foodService.getFoodById(id));
    }

    // Get all active foods
    @GetMapping
    public ResponseEntity<List<FoodResponse>> getAllFoods() {

        return ResponseEntity.ok(foodService.getAllFoods());
    }

    // Update existing food
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FoodResponse> updateFood(
            @PathVariable Long id,
            @Valid @RequestBody FoodRequest request) {

        return ResponseEntity.ok(foodService.updateFood(id, request));
    }

    // Deactivate food
    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deactivateFood(
            @PathVariable Long id) {

        foodService.deactivateFood(id);

        return ResponseEntity.noContent().build();
    }
}
