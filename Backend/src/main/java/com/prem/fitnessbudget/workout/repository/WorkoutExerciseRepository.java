
package com.prem.fitnessbudget.workout.repository;

import com.prem.fitnessbudget.workout.entity.WorkoutExercise;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkoutExerciseRepository
        extends JpaRepository<WorkoutExercise, Long> {

    List<WorkoutExercise> findAllByWorkout_IdOrderByDisplayOrderAsc(
            Long workoutId
    );

    Optional<WorkoutExercise> findByIdAndWorkout_Id(
            Long workoutExerciseId,
            Long workoutId
    );

    boolean existsByWorkout_IdAndExercise_Id(
            Long workoutId,
            Long exerciseId
    );
}
