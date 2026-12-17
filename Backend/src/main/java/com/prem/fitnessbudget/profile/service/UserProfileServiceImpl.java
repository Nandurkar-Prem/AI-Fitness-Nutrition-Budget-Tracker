
package com.prem.fitnessbudget.profile.service;

import com.prem.fitnessbudget.profile.dto.UserProfileRequest;
import com.prem.fitnessbudget.profile.dto.UserProfileResponse;
import com.prem.fitnessbudget.profile.entity.UserProfile;
import com.prem.fitnessbudget.profile.exception.UserProfileNotFoundException;
import com.prem.fitnessbudget.profile.repository.UserProfileRepository;
import com.prem.fitnessbudget.user.entity.User;
import com.prem.fitnessbudget.user.exception.UserNotFoundException;
import com.prem.fitnessbudget.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserProfileServiceImpl implements UserProfileService {

    private final UserProfileRepository userProfileRepository;
    private final UserRepository userRepository;

    @Override
    public UserProfileResponse createProfile(
            Long userId,
            UserProfileRequest request) {

        if (userProfileRepository.existsByUserId(userId)) {
            throw new IllegalStateException(
                    "User profile already exists for user id: " + userId
            );
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(
                        "User not found with id: " + userId
                ));

        UserProfile userProfile = new UserProfile();

        userProfile.setUser(user);
        userProfile.setAge(request.getAge());
        userProfile.setGender(request.getGender());
        userProfile.setHeight(request.getHeight());
        userProfile.setWeight(request.getWeight());
        userProfile.setActivityLevel(request.getActivityLevel());
        userProfile.setFitnessGoal(request.getFitnessGoal());
        userProfile.setDietType(request.getDietType());

        UserProfile savedUserProfile =
                userProfileRepository.save(userProfile);

        return mapToResponse(savedUserProfile);
    }

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponse getMyProfile(Long userId) {

        UserProfile userProfile = userProfileRepository
                .findByUserId(userId)
                .orElseThrow(() -> new UserProfileNotFoundException(
                        "Profile not found for user id: " + userId
                ));

        return mapToResponse(userProfile);
    }

    @Override
    public UserProfileResponse updateMyProfile(
            Long userId,
            UserProfileRequest request) {

        UserProfile userProfile = userProfileRepository
                .findByUserId(userId)
                .orElseThrow(() -> new UserProfileNotFoundException(
                        "Profile not found for user id: " + userId
                ));

        userProfile.setAge(request.getAge());
        userProfile.setGender(request.getGender());
        userProfile.setHeight(request.getHeight());
        userProfile.setWeight(request.getWeight());
        userProfile.setActivityLevel(request.getActivityLevel());
        userProfile.setFitnessGoal(request.getFitnessGoal());
        userProfile.setDietType(request.getDietType());

        UserProfile updatedUserProfile =
                userProfileRepository.save(userProfile);

        return mapToResponse(updatedUserProfile);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean myProfileExists(Long userId) {
        return userProfileRepository.existsByUserId(userId);
    }

    @Override
    public void deleteMyProfile(Long userId) {

        UserProfile userProfile = userProfileRepository
                .findByUserId(userId)
                .orElseThrow(() -> new UserProfileNotFoundException(
                        "Profile not found for user id: " + userId
                ));

        User user = userProfile.getUser();
        user.setUserProfile(null);

        userProfileRepository.delete(userProfile);
    }

    private UserProfileResponse mapToResponse(UserProfile userProfile) {

        UserProfileResponse response = new UserProfileResponse();

        response.setId(userProfile.getId());
        response.setUserId(userProfile.getUser().getId());
        response.setAge(userProfile.getAge());
        response.setGender(userProfile.getGender());
        response.setHeight(userProfile.getHeight());
        response.setWeight(userProfile.getWeight());
        response.setActivityLevel(userProfile.getActivityLevel());
        response.setFitnessGoal(userProfile.getFitnessGoal());
        response.setDietType(userProfile.getDietType());
        response.setCreatedAt(userProfile.getCreatedAt());
        response.setUpdatedAt(userProfile.getUpdatedAt());

        return response;
    }
}
