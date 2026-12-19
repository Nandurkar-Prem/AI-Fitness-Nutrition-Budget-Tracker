
package com.prem.fitnessbudget.food.dto;

import java.math.BigDecimal;
import java.util.List;

import com.prem.fitnessbudget.food.enums.DietaryType;
import com.prem.fitnessbudget.food.enums.FoodCategory;
import com.prem.fitnessbudget.food.enums.NutritionUnit;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FoodRequest {

    @NotBlank(message = "Food name is required")
    @Size(max = 150, message = "Food name cannot exceed 150 characters")
    private String name;

    @Size(max = 500, message = "Description cannot exceed 500 characters")
    private String description;

    @NotNull(message = "Food category is required")
    private FoodCategory category;

    @NotNull(message = "Nutrition basis quantity is required")
    @DecimalMin(value = "0.01", message = "Nutrition basis quantity must be greater than zero")
    private BigDecimal nutritionBasisQuantity;

    @NotNull(message = "Nutrition basis unit is required")
    private NutritionUnit nutritionBasisUnit;

    @NotNull(message = "Calories are required")
    @DecimalMin(value = "0.0", message = "Calories cannot be negative")
    private BigDecimal calories;

    @NotNull(message = "Protein is required")
    @DecimalMin(value = "0.0", message = "Protein cannot be negative")
    private BigDecimal protein;

    @NotNull(message = "Carbohydrates are required")
    @DecimalMin(value = "0.0", message = "Carbohydrates cannot be negative")
    private BigDecimal carbohydrates;

    @NotNull(message = "Fats are required")
    @DecimalMin(value = "0.0", message = "Fats cannot be negative")
    private BigDecimal fats;

    @NotNull(message = "Fiber is required")
    @DecimalMin(value = "0.0", message = "Fiber cannot be negative")
    private BigDecimal fiber;

    @NotNull(message = "Dietary type is required")
    private DietaryType dietaryType;

    @Size(max = 500, message = "Image URL cannot exceed 500 characters")
    @Pattern(
            regexp = "(?i)^(https?://\\S+)?$",
            message = "Image URL must be a valid HTTP or HTTPS URL"
    )
    private String imageUrl;

    private List<String> nutrientHighlights;
}
