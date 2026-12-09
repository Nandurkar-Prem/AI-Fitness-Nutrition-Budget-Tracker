
package com.prem.fitnessbudget.meal.dto.request;

import com.prem.fitnessbudget.food.enums.NutritionUnit;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class MealItemRequest {

    @NotNull(message = "Food ID is required")
    private Long foodId;

    @NotNull(message = "Quantity is required")
    @DecimalMin(value = "0.001", message = "Quantity must be greater than zero")
    @Digits(integer = 7, fraction = 3,
            message = "Quantity must have at most 3 decimal places")
    private BigDecimal quantity;

    @NotNull(message = "Quantity unit is required")
    private NutritionUnit quantityUnit;

}
