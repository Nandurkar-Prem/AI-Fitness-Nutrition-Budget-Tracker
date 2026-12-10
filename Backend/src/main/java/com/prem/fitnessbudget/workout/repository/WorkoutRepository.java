
package com.prem.fitnessbudget.workout.repository;

import com.prem.fitnessbudget.workout.entity.Workout;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WorkoutRepository extends JpaRepository<Workout, Long> {

    List<Workout> findAllByUser_IdOrderByWorkoutDateDesc(Long userId);

    List<Workout> findAllByUser_IdAndWorkoutDate(
            Long userId,
            LocalDate workoutDate
    );

    List<Workout> findAllByUser_IdAndWorkoutDateBetween(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    Optional<Workout> findByIdAndUser_Id(Long workoutId, Long userId);
}
