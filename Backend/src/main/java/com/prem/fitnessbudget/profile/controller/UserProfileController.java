package com.prem.fitnessbudget.profile.controller;

import com.prem.fitnessbudget.profile.dto.UserProfileRequest;
import com.prem.fitnessbudget.profile.dto.UserProfileResponse;
import com.prem.fitnessbudget.profile.service.UserProfileService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profiles")
public class UserProfileController {
    private final UserProfileService userProfileService;

    public UserProfileController(UserProfileService userProfileService){
        this.userProfileService = userProfileService;
    }

    @PostMapping
    public ResponseEntity<UserProfileResponse> createMyProfile(@RequestParam Long userId,
                                                               @RequestBody UserProfileRequest request){
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userProfileService.createProfile(userId, request));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<UserProfileResponse> getMyProfile(@PathVariable("userId") Long userid){
        UserProfileResponse response = userProfileService.getMyProfile(userid);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{userId}")
    public ResponseEntity<UserProfileResponse> updateMyProfile(@PathVariable("userId") Long userId,
                                                               @RequestBody UserProfileRequest request){
        UserProfileResponse response = userProfileService.updateMyProfile(userId, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{userId}/exists")
    public ResponseEntity<Boolean> existsByUserId(@PathVariable("userId") Long userId){
        boolean exists = userProfileService.existsByUserId(userId);
        return ResponseEntity.ok(exists);
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> deleteMyProfile(@PathVariable("userId") Long userId){
        userProfileService.deleteMyProfile(userId);
        return ResponseEntity.noContent().build();
    }
}
