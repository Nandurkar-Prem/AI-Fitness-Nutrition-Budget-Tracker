
package com.prem.fitnessbudget.meal.dto.response;

import com.prem.fitnessbudget.meal.enums.MealType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MealResponse {

    private Long id;

    private MealType mealType;

    private LocalDate mealDate;

    private LocalTime mealTime;

    private String notes;

    private List<MealItemResponse> mealItems;

    private MealNutritionResponse nutrition;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

}
