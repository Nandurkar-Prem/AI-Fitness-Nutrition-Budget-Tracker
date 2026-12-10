
package com.prem.fitnessbudget.workout.service.impl;

import com.prem.fitnessbudget.workout.dto.request.AddWorkoutExerciseRequest;
import com.prem.fitnessbudget.workout.dto.request.UpdateWorkoutExerciseRequest;
import com.prem.fitnessbudget.workout.dto.response.ExerciseResponse;
import com.prem.fitnessbudget.workout.dto.response.WorkoutExerciseResponse;
import com.prem.fitnessbudget.workout.dto.response.WorkoutSetResponse;
import com.prem.fitnessbudget.workout.entity.Exercise;
import com.prem.fitnessbudget.workout.entity.Workout;
import com.prem.fitnessbudget.workout.entity.WorkoutExercise;
import com.prem.fitnessbudget.workout.repository.ExerciseRepository;
import com.prem.fitnessbudget.workout.repository.WorkoutExerciseRepository;
import com.prem.fitnessbudget.workout.repository.WorkoutRepository;
import com.prem.fitnessbudget.workout.service.WorkoutExerciseService;

import jakarta.persistence.EntityNotFoundException;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class WorkoutExerciseServiceImpl
        implements WorkoutExerciseService {

    private final WorkoutExerciseRepository workoutExerciseRepository;
    private final WorkoutRepository workoutRepository;
    private final ExerciseRepository exerciseRepository;

    @Override
    public WorkoutExerciseResponse addExerciseToWorkout(
            Long userId,
            Long workoutId,
            AddWorkoutExerciseRequest request
    ) {

        Workout workout = getWorkoutEntity(userId, workoutId);

        Exercise exercise = exerciseRepository.findById(request.exerciseId())
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Exercise not found with ID: "
                                        + request.exerciseId()
                        )
                );

        if (!Boolean.TRUE.equals(exercise.getActive())) {
            throw new IllegalStateException(
                    "Inactive exercises cannot be added to a workout"
            );
        }

        boolean alreadyExists =
                workoutExerciseRepository.existsByWorkout_IdAndExercise_Id(
                        workoutId,
                        request.exerciseId()
                );

        if (alreadyExists) {
            throw new IllegalStateException(
                    "This exercise is already added to the workout"
            );
        }

        WorkoutExercise workoutExercise = new WorkoutExercise();

        workoutExercise.setWorkout(workout);
        workoutExercise.setExercise(exercise);
        workoutExercise.setDisplayOrder(request.displayOrder());
        workoutExercise.setNotes(request.notes());

        WorkoutExercise savedWorkoutExercise =
                workoutExerciseRepository.save(workoutExercise);

        return mapToResponse(savedWorkoutExercise);
    }

    @Override
    public WorkoutExerciseResponse updateWorkoutExercise(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            UpdateWorkoutExerciseRequest request
    ) {

        WorkoutExercise workoutExercise =
                getWorkoutExerciseEntity(
                        userId,
                        workoutId,
                        workoutExerciseId
                );

        workoutExercise.setDisplayOrder(request.displayOrder());
        workoutExercise.setNotes(request.notes());

        WorkoutExercise updatedWorkoutExercise =
                workoutExerciseRepository.save(workoutExercise);

        return mapToResponse(updatedWorkoutExercise);
    }

    @Override
    @Transactional(readOnly = true)
    public WorkoutExerciseResponse getWorkoutExerciseById(
            Long userId,
            Long workoutId,
            Long workoutExerciseId
    ) {

        WorkoutExercise workoutExercise =
                getWorkoutExerciseEntity(
                        userId,
                        workoutId,
                        workoutExerciseId
                );

        return mapToResponse(workoutExercise);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkoutExerciseResponse> getWorkoutExercises(
            Long userId,
            Long workoutId
    ) {

        // Verify that the workout belongs to the user.
        getWorkoutEntity(userId, workoutId);

        return workoutExerciseRepository
                .findAllByWorkout_IdOrderByDisplayOrderAsc(workoutId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public void removeExerciseFromWorkout(
            Long userId,
            Long workoutId,
            Long workoutExerciseId
    ) {

        WorkoutExercise workoutExercise =
                getWorkoutExerciseEntity(
                        userId,
                        workoutId,
                        workoutExerciseId
                );

        workoutExerciseRepository.delete(workoutExercise);
    }

    // ---------------- PRIVATE HELPER METHODS ----------------

    private Workout getWorkoutEntity(Long userId, Long workoutId) {

        return workoutRepository.findByIdAndUser_Id(workoutId, userId)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Workout not found with ID: " + workoutId
                        )
                );
    }

    private WorkoutExercise getWorkoutExerciseEntity(
            Long userId,
            Long workoutId,
            Long workoutExerciseId
    ) {

        // First verify workout ownership.
        getWorkoutEntity(userId, workoutId);

        return workoutExerciseRepository
                .findByIdAndWorkout_Id(workoutExerciseId, workoutId)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Workout exercise not found with ID: "
                                        + workoutExerciseId
                        )
                );
    }

    private WorkoutExerciseResponse mapToResponse(
            WorkoutExercise workoutExercise
    ) {

        Exercise exercise = workoutExercise.getExercise();

        ExerciseResponse exerciseResponse = new ExerciseResponse(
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

        List<WorkoutSetResponse> sets =
                workoutExercise.getSets()
                        .stream()
                        .map(set -> new WorkoutSetResponse(
                                set.getId(),
                                set.getSetNumber(),
                                set.getRepetitions(),
                                set.getWeight(),
                                set.getDurationSeconds(),
                                set.getDistance(),
                                set.getNotes(),
                                set.getCreatedAt(),
                                set.getUpdatedAt()
                        ))
                        .toList();

        return new WorkoutExerciseResponse(
                workoutExercise.getId(),
                exerciseResponse,
                workoutExercise.getDisplayOrder(),
                workoutExercise.getNotes(),
                sets,
                workoutExercise.getCreatedAt(),
                workoutExercise.getUpdatedAt()
        );
    }
}
