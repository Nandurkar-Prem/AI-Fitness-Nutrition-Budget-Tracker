package com.prem.fitnessbudget.common.cloudinary.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CloudinaryImageResponse {

    private String imageUrl;

    private String publicId;
}