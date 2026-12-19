
package com.prem.fitnessbudget.food.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.prem.fitnessbudget.food.enums.DietaryType;
import com.prem.fitnessbudget.food.enums.FoodCategory;
import com.prem.fitnessbudget.food.enums.NutritionUnit;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FoodResponse {

    private Long id;
    private String name;
    private String description;
    private FoodCategory category;

    private BigDecimal nutritionBasisQuantity;
    private NutritionUnit nutritionBasisUnit;

    private BigDecimal calories;
    private BigDecimal protein;
    private BigDecimal carbohydrates;
    private BigDecimal fats;
    private BigDecimal fiber;

    private DietaryType dietaryType;

    private Boolean active;

    private String imageUrl;

    private List<String> nutrientHighlights;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
