
package com.prem.fitnessbudget.workout.service.impl;

import com.prem.fitnessbudget.workout.dto.request.UpsertWorkoutSetRequest;
import com.prem.fitnessbudget.workout.dto.response.WorkoutSetResponse;
import com.prem.fitnessbudget.workout.entity.Workout;
import com.prem.fitnessbudget.workout.entity.WorkoutExercise;
import com.prem.fitnessbudget.workout.entity.WorkoutSet;
import com.prem.fitnessbudget.workout.repository.WorkoutExerciseRepository;
import com.prem.fitnessbudget.workout.repository.WorkoutRepository;
import com.prem.fitnessbudget.workout.repository.WorkoutSetRepository;
import com.prem.fitnessbudget.workout.service.WorkoutSetService;

import jakarta.persistence.EntityNotFoundException;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class WorkoutSetServiceImpl implements WorkoutSetService {

    private final WorkoutSetRepository workoutSetRepository;
    private final WorkoutExerciseRepository workoutExerciseRepository;
    private final WorkoutRepository workoutRepository;

    @Override
    public WorkoutSetResponse addWorkoutSet(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            UpsertWorkoutSetRequest request
    ) {

        WorkoutExercise workoutExercise =
                getWorkoutExerciseEntity(
                        userId,
                        workoutId,
                        workoutExerciseId
                );

        WorkoutSet workoutSet = new WorkoutSet();

        workoutSet.setWorkoutExercise(workoutExercise);

        mapRequestToEntity(request, workoutSet);

        WorkoutSet savedWorkoutSet =
                workoutSetRepository.save(workoutSet);

        return mapToResponse(savedWorkoutSet);
    }

    @Override
    public WorkoutSetResponse updateWorkoutSet(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            Long setId,
            UpsertWorkoutSetRequest request
    ) {

        WorkoutSet workoutSet = getWorkoutSetEntity(
                userId,
                workoutId,
                workoutExerciseId,
                setId
        );

        mapRequestToEntity(request, workoutSet);

        WorkoutSet updatedWorkoutSet =
                workoutSetRepository.save(workoutSet);

        return mapToResponse(updatedWorkoutSet);
    }

    @Override
    @Transactional(readOnly = true)
    public WorkoutSetResponse getWorkoutSetById(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            Long setId
    ) {

        WorkoutSet workoutSet = getWorkoutSetEntity(
                userId,
                workoutId,
                workoutExerciseId,
                setId
        );

        return mapToResponse(workoutSet);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkoutSetResponse> getWorkoutSets(
            Long userId,
            Long workoutId,
            Long workoutExerciseId
    ) {

        getWorkoutExerciseEntity(
                userId,
                workoutId,
                workoutExerciseId
        );

        return workoutSetRepository
                .findAllByWorkoutExercise_IdOrderBySetNumberAsc(
                        workoutExerciseId
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public void deleteWorkoutSet(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            Long setId
    ) {

        WorkoutSet workoutSet = getWorkoutSetEntity(
                userId,
                workoutId,
                workoutExerciseId,
                setId
        );

        workoutSetRepository.delete(workoutSet);
    }

    // ---------------- PRIVATE HELPER METHODS ----------------

    private WorkoutExercise getWorkoutExerciseEntity(
            Long userId,
            Long workoutId,
            Long workoutExerciseId
    ) {

        // Verify that the workout belongs to the user.
        workoutRepository.findByIdAndUser_Id(workoutId, userId)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Workout not found with ID: " + workoutId
                        )
                );

        // Verify that the exercise belongs to the specified workout.
        return workoutExerciseRepository
                .findByIdAndWorkout_Id(
                        workoutExerciseId,
                        workoutId
                )
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Workout exercise not found with ID: "
                                        + workoutExerciseId
                        )
                );
    }

    private WorkoutSet getWorkoutSetEntity(
            Long userId,
            Long workoutId,
            Long workoutExerciseId,
            Long setId
    ) {

        getWorkoutExerciseEntity(
                userId,
                workoutId,
                workoutExerciseId
        );

        return workoutSetRepository
                .findByIdAndWorkoutExercise_Id(
                        setId,
                        workoutExerciseId
                )
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Workout set not found with ID: " + setId
                        )
                );
    }

    private void mapRequestToEntity(
            UpsertWorkoutSetRequest request,
            WorkoutSet workoutSet
    ) {

        workoutSet.setSetNumber(request.setNumber());
        workoutSet.setRepetitions(request.repetitions());
        workoutSet.setWeight(request.weight());
        workoutSet.setDurationSeconds(request.durationSeconds());
        workoutSet.setDistance(request.distance());
        workoutSet.setNotes(request.notes());
    }

    private WorkoutSetResponse mapToResponse(WorkoutSet workoutSet) {

        return new WorkoutSetResponse(
                workoutSet.getId(),
                workoutSet.getSetNumber(),
                workoutSet.getRepetitions(),
                workoutSet.getWeight(),
                workoutSet.getDurationSeconds(),
                workoutSet.getDistance(),
                workoutSet.getNotes(),
                workoutSet.getCreatedAt(),
                workoutSet.getUpdatedAt()
        );
    }
}
