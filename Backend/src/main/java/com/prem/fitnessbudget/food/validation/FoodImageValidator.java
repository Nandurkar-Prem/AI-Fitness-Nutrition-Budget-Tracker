package com.prem.fitnessbudget.food.validation;

import java.io.IOException;
import java.util.Set;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import org.apache.tika.Tika;

@Component
public class FoodImageValidator {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp"
    );

    private final Tika tika = new Tika();

    public void validate(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image file is required");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("Image size cannot exceed 5 MB");
        }

        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new IllegalArgumentException(
                    "Only JPEG, PNG and WEBP images are allowed"
            );
        }

        try {
            String detectedType = tika.detect(file.getBytes());

            if (!ALLOWED_TYPES.contains(detectedType)) {
                throw new IllegalArgumentException(
                        "Uploaded file is not a valid supported image"
                );
            }

        } catch (IOException ex) {
            throw new IllegalArgumentException(
                    "Unable to read uploaded image",
                    ex
            );
        }
    }
}