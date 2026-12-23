package com.prem.fitnessbudget.food.controller;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.prem.fitnessbudget.food.dto.FoodResponse;
import com.prem.fitnessbudget.food.service.FoodImageService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/foods")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class FoodImageController {

    private final FoodImageService foodImageService;

    @PostMapping(
            value = "/{foodId}/image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<FoodResponse> uploadFoodImage(
            @PathVariable Long foodId,
            @RequestPart("file") MultipartFile file) {

        FoodResponse response =
                foodImageService.uploadFoodImage(foodId, file);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{foodId}/image")
    public ResponseEntity<FoodResponse> removeFoodImage(
            @PathVariable Long foodId) {

        FoodResponse response =
                foodImageService.removeFoodImage(foodId);

        return ResponseEntity.ok(response);
    }
}