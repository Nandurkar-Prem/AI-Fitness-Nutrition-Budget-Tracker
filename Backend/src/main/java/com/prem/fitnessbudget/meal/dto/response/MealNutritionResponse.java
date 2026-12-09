
package com.prem.fitnessbudget.meal.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MealNutritionResponse {

    private BigDecimal totalCalories;

    private BigDecimal totalProtein;

    private BigDecimal totalCarbohydrates;

    private BigDecimal totalFats;

    private BigDecimal totalFiber;

}
