
package com.prem.fitnessbudget.workout.service.impl;

import com.prem.fitnessbudget.workout.dto.request.UpsertExerciseRequest;
import com.prem.fitnessbudget.workout.dto.response.ExerciseResponse;
import com.prem.fitnessbudget.workout.entity.Exercise;
import com.prem.fitnessbudget.workout.enums.ExerciseCategory;
import com.prem.fitnessbudget.workout.repository.ExerciseRepository;
import com.prem.fitnessbudget.workout.service.ExerciseService;

import jakarta.persistence.EntityNotFoundException;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ExerciseServiceImpl implements ExerciseService {

    private final ExerciseRepository exerciseRepository;

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public ExerciseResponse createExercise(
            UpsertExerciseRequest request
    ) {

        Exercise exercise = new Exercise();

        mapRequestToEntity(request, exercise);

        exercise.setActive(true);

        Exercise savedExercise = exerciseRepository.save(exercise);

        return mapToResponse(savedExercise);
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public ExerciseResponse updateExercise(
            Long exerciseId,
            UpsertExerciseRequest request
    ) {

        Exercise exercise = getExerciseEntity(exerciseId);

        if (!exercise.getActive()) {
            throw new IllegalStateException(
                    "Inactive exercises cannot be updated"
            );
        }

        mapRequestToEntity(request, exercise);

        Exercise updatedExercise = exerciseRepository.save(exercise);

        return mapToResponse(updatedExercise);
    }

    @Override
    @Transactional(readOnly = true)
    public ExerciseResponse getExerciseById(Long exerciseId) {

        Exercise exercise = getExerciseEntity(exerciseId);

        return mapToResponse(exercise);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExerciseResponse> getAllExercises() {

        return exerciseRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExerciseResponse> getExercisesByCategory(
            ExerciseCategory category
    ) {

        return exerciseRepository.findAllByCategory(category)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExerciseResponse> getActiveExercises() {

        return exerciseRepository.findAllByActiveTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExerciseResponse> getActiveExercisesByCategory(
            ExerciseCategory category
    ) {

        return exerciseRepository
                .findAllByCategoryAndActiveTrue(category)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public void deactivateExercise(Long exerciseId) {

        Exercise exercise = getExerciseEntity(exerciseId);

        if (!exercise.getActive()) {
            throw new IllegalStateException(
                    "Exercise is already inactive"
            );
        }

        exercise.setActive(false);

        exerciseRepository.save(exercise);
    }

    // ---------------- PRIVATE HELPER METHODS ----------------

    private Exercise getExerciseEntity(Long exerciseId) {

        return exerciseRepository.findById(exerciseId)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Exercise not found with ID: " + exerciseId
                        )
                );
    }

    private void mapRequestToEntity(
            UpsertExerciseRequest request,
            Exercise exercise
    ) {

        exercise.setName(request.name());
        exercise.setDescription(request.description());
        exercise.setCategory(request.category());
        exercise.setMuscleGroup(request.muscleGroup());
        exercise.setEquipment(request.equipment());
        exercise.setDifficultyLevel(request.difficultyLevel());
    }

    private ExerciseResponse mapToResponse(Exercise exercise) {

        return new ExerciseResponse(
                exercise.getId(),
                exercise.getName(),
                exercise.getDescription(),
                exercise.getCategory(),
                exercise.getMuscleGroup(),
                exercise.getEquipment(),
                exercise.getDifficultyLevel(),
                exercise.getActive(),
                exercise.getCreatedAt(),
                exercise.getUpdatedAt()
        );
    }
}
