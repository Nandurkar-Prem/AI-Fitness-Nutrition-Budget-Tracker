
package com.prem.fitnessbudget.workout.service;

import com.prem.fitnessbudget.workout.dto.request.UpsertWorkoutRequest;
import com.prem.fitnessbudget.workout.dto.response.WorkoutResponse;

import java.time.LocalDate;
import java.util.List;

public interface WorkoutService {

    WorkoutResponse createWorkout(
            Long userId,
            UpsertWorkoutRequest request
    );

    WorkoutResponse updateWorkout(
            Long userId,
            Long workoutId,
            UpsertWorkoutRequest request
    );

    WorkoutResponse getWorkoutById(
            Long userId,
            Long workoutId
    );

    List<WorkoutResponse> getAllWorkouts(Long userId);

    List<WorkoutResponse> getWorkoutsByDate(
            Long userId,
            LocalDate workoutDate
    );

    List<WorkoutResponse> getWorkoutsBetweenDates(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    void deleteWorkout(Long userId, Long workoutId);
}
