
package com.prem.fitnessbudget.food.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;

import com.prem.fitnessbudget.common.cloudinary.CloudinaryService;
import com.prem.fitnessbudget.common.cloudinary.dto.CloudinaryImageResponse;
import com.prem.fitnessbudget.food.dto.FoodResponse;
import com.prem.fitnessbudget.food.entity.Food;
import com.prem.fitnessbudget.food.exceptions.FoodNotFoundException;
import com.prem.fitnessbudget.food.repository.FoodRepository;
import com.prem.fitnessbudget.food.validation.FoodImageValidator;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FoodImageService {

    private static final Logger log =
            LoggerFactory.getLogger(FoodImageService.class);

    private final CloudinaryService cloudinaryService;
    private final FoodImageValidator foodImageValidator;
    private final FoodRepository foodRepository;
    private final FoodService foodService;
    private final TransactionTemplate transactionTemplate;

    public FoodResponse uploadFoodImage(Long foodId, MultipartFile file) {

        // 1. Validate the uploaded image
        foodImageValidator.validate(file);

        // 2. Verify that the food exists
        foodRepository.findById(foodId)
                .orElseThrow(() -> new FoodNotFoundException(
                        "Food not found with id: " + foodId
                ));

        // 3. Upload the new image to Cloudinary
        CloudinaryImageResponse uploadedImage =
                cloudinaryService.uploadImage(file);

        String previousPublicId;

        try {

            // 4. Save the new image details in a database transaction
            previousPublicId = transactionTemplate.execute(status -> {

                Food food = foodRepository.findById(foodId)
                        .orElseThrow(() -> new FoodNotFoundException(
                                "Food not found with id: " + foodId
                        ));

                String oldPublicId = food.getImagePublicId();

                food.setImageUrl(uploadedImage.getImageUrl());
                food.setImagePublicId(uploadedImage.getPublicId());

                foodRepository.save(food);

                return oldPublicId;
            });

        } catch (RuntimeException ex) {

            // 5. Compensate if the database update fails
            try {
                cloudinaryService.deleteImage(uploadedImage.getPublicId());
            } catch (RuntimeException cleanupException) {
                log.error(
                        "Failed to clean up newly uploaded Cloudinary image: {}",
                        uploadedImage.getPublicId(),
                        cleanupException
                );
            }

            throw ex;
        }

        // 6. Delete the previous image only after database commit
        if (previousPublicId != null && !previousPublicId.isBlank()) {

            try {
                cloudinaryService.deleteImage(previousPublicId);

            } catch (RuntimeException ex) {
                log.error(
                        "Failed to delete previous Cloudinary image: {}",
                        previousPublicId,
                        ex
                );
            }
        }

        // 7. Return updated food details
        return foodService.getFoodById(foodId);
    }

    public FoodResponse removeFoodImage(Long foodId) {

        // 1. Verify that the food exists
        Food food = foodRepository.findById(foodId)
                .orElseThrow(() -> new FoodNotFoundException(
                        "Food not found with id: " + foodId
                ));

        // 2. Capture the existing Cloudinary public ID
        String previousPublicId = food.getImagePublicId();

        // 3. No image exists — return the current food details
        if (previousPublicId == null || previousPublicId.isBlank()) {
            return foodService.getFoodById(foodId);
        }

        // 4. Clear image details inside a database transaction
        transactionTemplate.executeWithoutResult(status -> {

            Food existingFood = foodRepository.findById(foodId)
                    .orElseThrow(() -> new FoodNotFoundException(
                            "Food not found with id: " + foodId
                    ));

            existingFood.setImageUrl(null);
            existingFood.setImagePublicId(null);

            foodRepository.save(existingFood);
        });

        // 5. Delete the Cloudinary image only after database commit
        try {
            cloudinaryService.deleteImage(previousPublicId);

        } catch (RuntimeException ex) {
            log.error(
                    "Failed to delete Cloudinary image: {}",
                    previousPublicId,
                    ex
            );
        }

        // 6. Return updated food details
        return foodService.getFoodById(foodId);
    }
}
