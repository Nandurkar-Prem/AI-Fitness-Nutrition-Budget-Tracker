
package com.prem.fitnessbudget.meal.service;

import com.prem.fitnessbudget.food.entity.Food;
import com.prem.fitnessbudget.food.repository.FoodRepository;
import com.prem.fitnessbudget.food.exceptions.FoodNotFoundException;
import com.prem.fitnessbudget.food.exceptions.ResourceNotFoundException;
import com.prem.fitnessbudget.food.exceptions.BusinessValidationException;
import com.prem.fitnessbudget.meal.dto.request.MealItemRequest;
import com.prem.fitnessbudget.meal.dto.request.MealRequest;
import com.prem.fitnessbudget.meal.dto.response.MealItemResponse;
import com.prem.fitnessbudget.meal.dto.response.MealNutritionResponse;
import com.prem.fitnessbudget.meal.dto.response.MealResponse;
import com.prem.fitnessbudget.meal.entity.Meal;
import com.prem.fitnessbudget.meal.entity.MealItem;
import com.prem.fitnessbudget.meal.enums.MealType;
import com.prem.fitnessbudget.meal.repository.MealRepository;
import com.prem.fitnessbudget.user.entity.User;
import com.prem.fitnessbudget.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class MealServiceImpl implements MealService {

    private static final int CALCULATION_SCALE = 4;

    private final MealRepository mealRepository;
    private final FoodRepository foodRepository;
    private final UserRepository userRepository;

    // CREATE MEAL
    @Override
    public MealResponse createMeal(Long userId, MealRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id: " + userId
                        ));

        Meal meal = new Meal();

        meal.setUser(user);
        meal.setMealType(request.getMealType());
        meal.setMealDate(request.getMealDate());
        meal.setMealTime(request.getMealTime());
        meal.setNotes(request.getNotes());

        for (MealItemRequest itemRequest : request.getMealItems()) {
            MealItem mealItem = createMealItem(itemRequest);
            meal.addMealItem(mealItem);
        }

        Meal savedMeal = mealRepository.save(meal);

        return mapToMealResponse(savedMeal);
    }

    // GET MEAL BY ID
    @Override
    @Transactional(readOnly = true)
    public MealResponse getMealById(Long mealId, Long userId) {

        Meal meal = findMealByIdAndUserId(mealId, userId);

        return mapToMealResponse(meal);
    }

    // GET ALL MEALS
    @Override
    @Transactional(readOnly = true)
    public List<MealResponse> getAllMeals(Long userId) {

        return mealRepository.findAllByUserId(userId)
                .stream()
                .map(this::mapToMealResponse)
                .toList();
    }

    // GET MEALS BY DATE
    @Override
    @Transactional(readOnly = true)
    public List<MealResponse> getMealsByDate(
            Long userId,
            LocalDate mealDate
    ) {

        return mealRepository
                .findAllByUserIdAndMealDate(userId, mealDate)
                .stream()
                .map(this::mapToMealResponse)
                .toList();
    }

    // GET MEALS BY DATE RANGE
    @Override
    @Transactional(readOnly = true)
    public List<MealResponse> getMealsByDateRange(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        if (startDate.isAfter(endDate)) {
            throw new BusinessValidationException(
                    "Start date cannot be after end date"
            );
        }

        return mealRepository
                .findAllByUserIdAndMealDateBetween(
                        userId,
                        startDate,
                        endDate
                )
                .stream()
                .map(this::mapToMealResponse)
                .toList();
    }

    // GET MEALS BY TYPE
    @Override
    @Transactional(readOnly = true)
    public List<MealResponse> getMealsByType(
            Long userId,
            MealType mealType
    ) {

        return mealRepository
                .findAllByUserIdAndMealType(userId, mealType)
                .stream()
                .map(this::mapToMealResponse)
                .toList();
    }

    // UPDATE MEAL
    @Override
    public MealResponse updateMeal(
            Long mealId,
            Long userId,
            MealRequest request
    ) {

        Meal meal = findMealByIdAndUserId(mealId, userId);

        meal.setMealType(request.getMealType());
        meal.setMealDate(request.getMealDate());
        meal.setMealTime(request.getMealTime());
        meal.setNotes(request.getNotes());

        // Remove existing items.
        List<MealItem> existingItems =
                new ArrayList<>(meal.getMealItems());

        existingItems.forEach(meal::removeMealItem);

        // Add updated items.
        for (MealItemRequest itemRequest : request.getMealItems()) {
            MealItem mealItem = createMealItem(itemRequest);
            meal.addMealItem(mealItem);
        }

        Meal updatedMeal = mealRepository.save(meal);

        return mapToMealResponse(updatedMeal);
    }

    // DELETE MEAL
    @Override
    public void deleteMeal(Long mealId, Long userId) {

        Meal meal = findMealByIdAndUserId(mealId, userId);

        mealRepository.delete(meal);
    }

    // FIND MEAL WITH USER OWNERSHIP CHECK
    private Meal findMealByIdAndUserId(
            Long mealId,
            Long userId
    ) {

        return mealRepository
                .findByIdAndUserId(mealId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Meal not found with id: " + mealId
                        ));
    }

    // CREATE MEAL ITEM WITH FOOD SNAPSHOT
    private MealItem createMealItem(MealItemRequest request) {

        Food food = foodRepository.findById(request.getFoodId())
                .orElseThrow(() ->
                        new FoodNotFoundException(
                                "Food not found with id: "
                                        + request.getFoodId()
                        ));

        if (!food.getActive()) {
            throw new BusinessValidationException(
                    "Food is inactive: " + food.getName()
            );
        }

        if (request.getQuantity().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessValidationException(
                    "Quantity must be greater than zero"
            );
        }

        if (request.getQuantityUnit() != food.getNutritionBasisUnit()) {
            throw new BusinessValidationException(
                    "Quantity unit must match the food nutrition basis unit"
            );
        }

        MealItem mealItem = new MealItem();

        mealItem.setFood(food);
        mealItem.setFoodNameSnapshot(food.getName());

        mealItem.setQuantity(request.getQuantity());
        mealItem.setQuantityUnit(request.getQuantityUnit());

        // Store original nutritional basis.
        mealItem.setNutritionBasisQuantitySnapshot(
                food.getNutritionBasisQuantity()
        );

        mealItem.setNutritionBasisUnitSnapshot(
                food.getNutritionBasisUnit()
        );

        // Store nutritional snapshots.
        mealItem.setCaloriesSnapshot(food.getCalories());
        mealItem.setProteinSnapshot(food.getProtein());
        mealItem.setCarbohydratesSnapshot(food.getCarbohydrates());
        mealItem.setFatsSnapshot(food.getFats());
        mealItem.setFiberSnapshot(food.getFiber());

        return mealItem;
    }

    // MAP MEAL ENTITY TO RESPONSE DTO
    private MealResponse mapToMealResponse(Meal meal) {

        List<MealItemResponse> itemResponses =
                meal.getMealItems()
                        .stream()
                        .map(this::mapToMealItemResponse)
                        .toList();

        MealNutritionResponse nutrition =
                calculateMealNutrition(meal.getMealItems());

        return new MealResponse(
                meal.getId(),
                meal.getMealType(),
                meal.getMealDate(),
                meal.getMealTime(),
                meal.getNotes(),
                itemResponses,
                nutrition,
                meal.getCreatedAt(),
                meal.getUpdatedAt()
        );
    }

    // MAP MEAL ITEM ENTITY TO RESPONSE DTO
    private MealItemResponse mapToMealItemResponse(MealItem item) {

        return new MealItemResponse(
                item.getId(),
                item.getFood().getId(),
                item.getFoodNameSnapshot(),
                item.getQuantity(),
                item.getQuantityUnit(),
                calculateConsumedNutrition(
                        item.getCaloriesSnapshot(),
                        item.getQuantity(),
                        item.getNutritionBasisQuantitySnapshot()
                ),
                calculateConsumedNutrition(
                        item.getProteinSnapshot(),
                        item.getQuantity(),
                        item.getNutritionBasisQuantitySnapshot()
                ),
                calculateConsumedNutrition(
                        item.getCarbohydratesSnapshot(),
                        item.getQuantity(),
                        item.getNutritionBasisQuantitySnapshot()
                ),
                calculateConsumedNutrition(
                        item.getFatsSnapshot(),
                        item.getQuantity(),
                        item.getNutritionBasisQuantitySnapshot()
                ),
                calculateConsumedNutrition(
                        item.getFiberSnapshot(),
                        item.getQuantity(),
                        item.getNutritionBasisQuantitySnapshot()
                )
        );
    }

    // CALCULATE NUTRITION FOR CONSUMED QUANTITY
    private BigDecimal calculateConsumedNutrition(
            BigDecimal nutritionPerBasis,
            BigDecimal quantity,
            BigDecimal basisQuantity
    ) {

        return nutritionPerBasis
                .multiply(quantity)
                .divide(
                        basisQuantity,
                        CALCULATION_SCALE,
                        RoundingMode.HALF_UP
                );
    }

    // CALCULATE TOTAL NUTRITION FOR THE MEAL
    private MealNutritionResponse calculateMealNutrition(
            List<MealItem> mealItems
    ) {

        BigDecimal calories = BigDecimal.ZERO;
        BigDecimal protein = BigDecimal.ZERO;
        BigDecimal carbohydrates = BigDecimal.ZERO;
        BigDecimal fats = BigDecimal.ZERO;
        BigDecimal fiber = BigDecimal.ZERO;

        for (MealItem item : mealItems) {

            BigDecimal quantity = item.getQuantity();
            BigDecimal basis = item.getNutritionBasisQuantitySnapshot();

            calories = calories.add(
                    calculateConsumedNutrition(
                            item.getCaloriesSnapshot(), quantity, basis
                    )
            );

            protein = protein.add(
                    calculateConsumedNutrition(
                            item.getProteinSnapshot(), quantity, basis
                    )
            );

            carbohydrates = carbohydrates.add(
                    calculateConsumedNutrition(
                            item.getCarbohydratesSnapshot(), quantity, basis
                    )
            );

            fats = fats.add(
                    calculateConsumedNutrition(
                            item.getFatsSnapshot(), quantity, basis
                    )
            );

            fiber = fiber.add(
                    calculateConsumedNutrition(
                            item.getFiberSnapshot(), quantity, basis
                    )
            );
        }

        return new MealNutritionResponse(
                calories.setScale(CALCULATION_SCALE, RoundingMode.HALF_UP),
                protein.setScale(CALCULATION_SCALE, RoundingMode.HALF_UP),
                carbohydrates.setScale(CALCULATION_SCALE, RoundingMode.HALF_UP),
                fats.setScale(CALCULATION_SCALE, RoundingMode.HALF_UP),
                fiber.setScale(CALCULATION_SCALE, RoundingMode.HALF_UP)
        );
    }
}
