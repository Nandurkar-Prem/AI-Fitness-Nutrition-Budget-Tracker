package com.prem.fitnessbudget.workout.controller;

import com.prem.fitnessbudget.workout.dto.request.UpsertExerciseRequest;
import com.prem.fitnessbudget.workout.dto.response.ExerciseResponse;
import com.prem.fitnessbudget.workout.enums.ExerciseCategory;
import com.prem.fitnessbudget.workout.service.ExerciseService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exercises")
@RequiredArgsConstructor
public class ExerciseController {

    private final ExerciseService exerciseService;

    // CREATE EXERCISE
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ExerciseResponse> createExercise(
            @Valid @RequestBody UpsertExerciseRequest request
    ) {

        ExerciseResponse response =
                exerciseService.createExercise(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // GET ALL EXERCISES (includes inactive — ADMIN only)
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ExerciseResponse>> getAllExercises() {

        return ResponseEntity.ok(
                exerciseService.getAllExercises()
        );
    }

    // GET EXERCISE BY ID
    @GetMapping("/{exerciseId}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ExerciseResponse> getExerciseById(
            @PathVariable Long exerciseId
    ) {

        return ResponseEntity.ok(
                exerciseService.getExerciseById(exerciseId)
        );
    }

    // GET EXERCISES BY CATEGORY (includes inactive — ADMIN only)
    @GetMapping("/category/{category}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ExerciseResponse>> getExercisesByCategory(
            @PathVariable ExerciseCategory category
    ) {

        return ResponseEntity.ok(
                exerciseService.getExercisesByCategory(category)
        );
    }

    // GET ALL ACTIVE EXERCISES
    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<ExerciseResponse>> getActiveExercises() {

        return ResponseEntity.ok(
                exerciseService.getActiveExercises()
        );
    }

    // GET ACTIVE EXERCISES BY CATEGORY
    @GetMapping("/active/category/{category}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<ExerciseResponse>> getActiveExercisesByCategory(
            @PathVariable ExerciseCategory category
    ) {

        return ResponseEntity.ok(
                exerciseService.getActiveExercisesByCategory(category)
        );
    }

    // UPDATE EXERCISE
    @PutMapping("/{exerciseId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ExerciseResponse> updateExercise(
            @PathVariable Long exerciseId,
            @Valid @RequestBody UpsertExerciseRequest request
    ) {

        return ResponseEntity.ok(
                exerciseService.updateExercise(exerciseId, request)
        );
    }

    // DEACTIVATE EXERCISE
    @PatchMapping("/{exerciseId}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deactivateExercise(
            @PathVariable Long exerciseId
    ) {

        exerciseService.deactivateExercise(exerciseId);

        return ResponseEntity.noContent().build();
    }
}