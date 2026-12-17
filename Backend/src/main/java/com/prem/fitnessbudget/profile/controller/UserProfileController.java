
package com.prem.fitnessbudget.profile.controller;

import com.prem.fitnessbudget.profile.dto.UserProfileRequest;
import com.prem.fitnessbudget.profile.dto.UserProfileResponse;
import com.prem.fitnessbudget.profile.service.UserProfileService;
import com.prem.fitnessbudget.security.NutriBudgetUserPrincipal;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profiles")
@RequiredArgsConstructor
public class UserProfileController {

    private final UserProfileService userProfileService;

    // Create profile for the authenticated user
    @PostMapping("/me")
    public ResponseEntity<UserProfileResponse> createMyProfile(
            @AuthenticationPrincipal NutriBudgetUserPrincipal principal,
            @Valid @RequestBody UserProfileRequest request) {

        UserProfileResponse response =
                userProfileService.createProfile(
                        principal.getUserId(), request
                );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get profile of the authenticated user
    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getMyProfile(
            @AuthenticationPrincipal NutriBudgetUserPrincipal principal) {

        return ResponseEntity.ok(
                userProfileService.getMyProfile(principal.getUserId())
        );
    }

    // Update profile of the authenticated user
    @PutMapping("/me")
    public ResponseEntity<UserProfileResponse> updateMyProfile(
            @AuthenticationPrincipal NutriBudgetUserPrincipal principal,
            @Valid @RequestBody UserProfileRequest request) {

        return ResponseEntity.ok(
                userProfileService.updateMyProfile(
                        principal.getUserId(), request
                )
        );
    }

    // Check whether the authenticated user has a profile
    @GetMapping("/me/exists")
    public ResponseEntity<Boolean> myProfileExists(
            @AuthenticationPrincipal NutriBudgetUserPrincipal principal) {

        return ResponseEntity.ok(
                userProfileService.myProfileExists(principal.getUserId())
        );
    }

    // Delete profile of the authenticated user
    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteMyProfile(
            @AuthenticationPrincipal NutriBudgetUserPrincipal principal) {

        userProfileService.deleteMyProfile(principal.getUserId());

        return ResponseEntity.noContent().build();
    }
}
