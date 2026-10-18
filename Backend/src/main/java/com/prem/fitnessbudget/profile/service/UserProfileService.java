package com.prem.fitnessbudget.profile.service;

import com.prem.fitnessbudget.profile.dto.UserProfileRequest;
import com.prem.fitnessbudget.profile.dto.UserProfileResponse;

public interface UserProfileService {

    UserProfileResponse createProfile(Long userid, UserProfileRequest request);

    // For the currently authenticated user
    UserProfileResponse getMyProfile(Long id);

    // For authorized access to a specific user - Like if we want to find a user without authenticating we can
    //use this method as well.
    //UserProfileResponse getProfileByUserId(Long userId);

    UserProfileResponse updateMyProfile(Long userId, UserProfileRequest request);

    boolean existsByUserId(Long userId);

    void deleteMyProfile(Long userId);
}
