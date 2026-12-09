
package com.prem.fitnessbudget.meal.entity;

import com.prem.fitnessbudget.food.entity.Food;
import com.prem.fitnessbudget.food.enums.NutritionUnit;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "meal_items")
@Getter
@Setter
@NoArgsConstructor
public class MealItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Parent meal.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "meal_id", nullable = false)
    private Meal meal;

    // Reference to the original Food catalog entry.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "food_id", nullable = false)
    private Food food;

    // Food name at the time of consumption.
    @Column(name = "food_name_snapshot", nullable = false, length = 150)
    private String foodNameSnapshot;

    // Actual quantity consumed.
    @Column(nullable = false, precision = 10, scale = 3)
    private BigDecimal quantity;

    @Enumerated(EnumType.STRING)
    @Column(name = "quantity_unit", nullable = false, length = 20)
    private NutritionUnit quantityUnit;

    // Original nutritional basis from Food.
    @Column(
            name = "nutrition_basis_quantity_snapshot",
            nullable = false,
            precision = 10,
            scale = 3
    )
    private BigDecimal nutritionBasisQuantitySnapshot;

    @Enumerated(EnumType.STRING)
    @Column(name = "nutrition_basis_unit_snapshot", nullable = false, length = 20)
    private NutritionUnit nutritionBasisUnitSnapshot;

    // Nutritional values per original basis.
    @Column(name = "calories_snapshot", nullable = false, precision = 12, scale = 4)
    private BigDecimal caloriesSnapshot;

    @Column(name = "protein_snapshot", nullable = false, precision = 12, scale = 4)
    private BigDecimal proteinSnapshot;

    @Column(name = "carbohydrates_snapshot", nullable = false, precision = 12, scale = 4)
    private BigDecimal carbohydratesSnapshot;

    @Column(name = "fats_snapshot", nullable = false, precision = 12, scale = 4)
    private BigDecimal fatsSnapshot;

    @Column(name = "fiber_snapshot", nullable = false, precision = 12, scale = 4)
    private BigDecimal fiberSnapshot;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
