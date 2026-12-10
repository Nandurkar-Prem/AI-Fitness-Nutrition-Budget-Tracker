
package com.prem.fitnessbudget.workout.service.impl;

import com.prem.fitnessbudget.user.entity.User;
import com.prem.fitnessbudget.user.repository.UserRepository;
import com.prem.fitnessbudget.workout.dto.request.UpsertWorkoutRequest;
import com.prem.fitnessbudget.workout.dto.response.*;
import com.prem.fitnessbudget.workout.entity.*;
import com.prem.fitnessbudget.workout.repository.WorkoutRepository;
import com.prem.fitnessbudget.workout.service.WorkoutService;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class WorkoutServiceImpl implements WorkoutService {

    private final WorkoutRepository workoutRepository;
    private final UserRepository userRepository;

    @Override
    public WorkoutResponse createWorkout(
            Long userId,
            UpsertWorkoutRequest request
    ) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "User not found with ID: " + userId
                        )
                );

        Workout workout = new Workout();
        workout.setUser(user);

        mapRequestToEntity(request, workout);

        Workout savedWorkout = workoutRepository.save(workout);

        return mapToResponse(savedWorkout);
    }

    @Override
    public WorkoutResponse updateWorkout(
            Long userId,
            Long workoutId,
            UpsertWorkoutRequest request
    ) {

        Workout workout = getWorkoutEntity(userId, workoutId);

        mapRequestToEntity(request, workout);

        Workout updatedWorkout = workoutRepository.save(workout);

        return mapToResponse(updatedWorkout);
    }

    @Override
    @Transactional(readOnly = true)
    public WorkoutResponse getWorkoutById(
            Long userId,
            Long workoutId
    ) {

        Workout workout = getWorkoutEntity(userId, workoutId);

        return mapToResponse(workout);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkoutResponse> getAllWorkouts(Long userId) {

        return workoutRepository
                .findAllByUser_IdOrderByWorkoutDateDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkoutResponse> getWorkoutsByDate(
            Long userId,
            LocalDate workoutDate
    ) {

        return workoutRepository
                .findAllByUser_IdAndWorkoutDate(userId, workoutDate)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkoutResponse> getWorkoutsBetweenDates(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        if (startDate.isAfter(endDate)) {
            throw new IllegalArgumentException(
                    "Start date cannot be after end date"
            );
        }

        return workoutRepository
                .findAllByUser_IdAndWorkoutDateBetween(
                        userId,
                        startDate,
                        endDate
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public void deleteWorkout(Long userId, Long workoutId) {

        Workout workout = getWorkoutEntity(userId, workoutId);

        workoutRepository.delete(workout);
    }

    // ---------------- PRIVATE HELPER METHODS ----------------

    private Workout getWorkoutEntity(Long userId, Long workoutId) {

        return workoutRepository
                .findByIdAndUser_Id(workoutId, userId)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Workout not found with ID: " + workoutId
                        )
                );
    }

    private void mapRequestToEntity(
            UpsertWorkoutRequest request,
            Workout workout
    ) {

        workout.setWorkoutDate(request.workoutDate());
        workout.setStartTime(request.startTime());
        workout.setEndTime(request.endTime());
        workout.setDurationMinutes(request.durationMinutes());
        workout.setNotes(request.notes());
    }

    // Map Workout -> WorkoutResponse
    private WorkoutResponse mapToResponse(Workout workout) {

        List<WorkoutExerciseResponse> exercises =
                workout.getWorkoutExercises()
                        .stream()
                        .map(this::mapWorkoutExerciseToResponse)
                        .toList();

        return new WorkoutResponse(
                workout.getId(),
                workout.getWorkoutDate(),
                workout.getStartTime(),
                workout.getEndTime(),
                workout.getDurationMinutes(),
                workout.getNotes(),
                exercises,
                workout.getCreatedAt(),
                workout.getUpdatedAt()
        );
    }

    // Map WorkoutExercise -> WorkoutExerciseResponse
    private WorkoutExerciseResponse mapWorkoutExerciseToResponse(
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
                        .map(this::mapWorkoutSetToResponse)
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

    // Map WorkoutSet -> WorkoutSetResponse
    private WorkoutSetResponse mapWorkoutSetToResponse(
            WorkoutSet workoutSet
    ) {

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
