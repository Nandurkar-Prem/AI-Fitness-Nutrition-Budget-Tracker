
package com.prem.fitnessbudget.meal.dto.response;

import com.prem.fitnessbudget.food.enums.NutritionUnit;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MealItemResponse {

    private Long id;

    private Long foodId;

    private String foodName;

    private BigDecimal quantity;

    private NutritionUnit quantityUnit;

    private BigDecimal calories;

    private BigDecimal protein;

    private BigDecimal carbohydrates;

    private BigDecimal fats;

    private BigDecimal fiber;

}
