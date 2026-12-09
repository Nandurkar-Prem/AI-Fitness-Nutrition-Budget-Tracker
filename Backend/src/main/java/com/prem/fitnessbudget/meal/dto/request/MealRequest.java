
package com.prem.fitnessbudget.meal.dto.request;

import com.prem.fitnessbudget.meal.enums.MealType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Getter
@Setter
public class MealRequest {

    @NotNull(message = "Meal type is required")
    private MealType mealType;

    @NotNull(message = "Meal date is required")
    private LocalDate mealDate;

    private LocalTime mealTime;

    @Size(max = 500, message = "Notes cannot exceed 500 characters")
    private String notes;

    @NotEmpty(message = "A meal must contain at least one food item")
    @Valid
    private List<MealItemRequest> mealItems;

}
