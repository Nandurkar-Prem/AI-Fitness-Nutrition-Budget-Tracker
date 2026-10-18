package com.prem.fitnessbudget.goal.repository;

import com.prem.fitnessbudget.goal.entity.Goal;
import com.prem.fitnessbudget.goal.enums.GoalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findAllByUser_Id(Long userId);

    Optional<Goal> findByIdAndUser_Id(Long goalId, Long userId);

    boolean existsByUser_IdAndStatus(
            Long userId,
            GoalStatus status
    );

    boolean existsByUser_IdAndStatusAndIdNot(
            Long userId,
            GoalStatus status,
            Long goalId
    );
}
