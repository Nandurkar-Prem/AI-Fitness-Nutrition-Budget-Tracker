
package com.prem.fitnessbudget.workout.repository;

import com.prem.fitnessbudget.workout.entity.Exercise;
import com.prem.fitnessbudget.workout.enums.ExerciseCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {

    List<Exercise> findAllByCategory(ExerciseCategory category);

    List<Exercise> findAllByActiveTrue();

    List<Exercise> findAllByCategoryAndActiveTrue(
            ExerciseCategory category
    );

}
