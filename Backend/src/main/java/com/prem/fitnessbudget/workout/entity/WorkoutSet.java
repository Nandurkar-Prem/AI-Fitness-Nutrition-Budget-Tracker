
package com.prem.fitnessbudget.workout.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "workout_sets",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_workout_sets_exercise_set_number",
                        columnNames = {"workout_exercise_id", "set_number"}
                )
        },
        indexes = {
                @Index(
                        name = "idx_workout_sets_workout_exercise_id",
                        columnList = "workout_exercise_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class WorkoutSet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "workout_exercise_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_workout_sets_workout_exercise"
            )
    )
    private WorkoutExercise workoutExercise;

    @Column(name = "set_number", nullable = false)
    private Integer setNumber;

    @Column
    private Integer repetitions;

    @Column(precision = 8, scale = 2)
    private BigDecimal weight;

    @Column(name = "duration_seconds")
    private Integer durationSeconds;

    @Column(precision = 10, scale = 2)
    private BigDecimal distance;

    @Column(length = 500)
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
