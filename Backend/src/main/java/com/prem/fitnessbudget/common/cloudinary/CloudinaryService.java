package com.prem.fitnessbudget.common.cloudinary;

import java.io.IOException;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import com.prem.fitnessbudget.common.cloudinary.dto.CloudinaryImageResponse;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CloudinaryService {

    private final Cloudinary cloudinary;

    public CloudinaryImageResponse uploadImage(MultipartFile file) {

        try {
            Map<?, ?> result = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "resource_type", "image",
                            "folder", "nutribudget/foods"
                    )
            );

            String imageUrl = (String) result.get("secure_url");
            String publicId = (String) result.get("public_id");

            if (imageUrl == null || publicId == null) {
                throw new IllegalStateException(
                        "Cloudinary did not return the required image details"
                );
            }

            return new CloudinaryImageResponse(imageUrl, publicId);

        } catch (IOException ex) {
            throw new RuntimeException(
                    "Failed to read image during Cloudinary upload", ex
            );
        }
    }

    public void deleteImage(String publicId) {

        try {
            cloudinary.uploader().destroy(
                    publicId,
                    ObjectUtils.asMap("resource_type", "image")
            );

        } catch (Exception ex) {
            throw new RuntimeException("Failed to delete image from Cloudinary", ex);
        }
    }
}