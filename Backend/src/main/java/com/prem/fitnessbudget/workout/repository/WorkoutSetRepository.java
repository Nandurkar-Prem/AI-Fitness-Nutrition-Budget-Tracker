
package com.prem.fitnessbudget.workout.repository;

import com.prem.fitnessbudget.workout.entity.WorkoutSet;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkoutSetRepository extends JpaRepository<WorkoutSet, Long> {

    List<WorkoutSet> findAllByWorkoutExercise_IdOrderBySetNumberAsc(
            Long workoutExerciseId
    );

    Optional<WorkoutSet> findByIdAndWorkoutExercise_Id(
            Long setId,
            Long workoutExerciseId
    );

}
