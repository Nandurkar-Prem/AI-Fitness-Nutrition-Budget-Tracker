
package com.prem.fitnessbudget.profile.service;

import com.prem.fitnessbudget.profile.dto.UserProfileRequest;
import com.prem.fitnessbudget.profile.dto.UserProfileResponse;

public interface UserProfileService {

    UserProfileResponse createProfile(
            Long userId,
            UserProfileRequest request
    );

    UserProfileResponse getMyProfile(Long userId);

    UserProfileResponse updateMyProfile(
            Long userId,
            UserProfileRequest request
    );

    boolean myProfileExists(Long userId);

    void deleteMyProfile(Long userId);
}
