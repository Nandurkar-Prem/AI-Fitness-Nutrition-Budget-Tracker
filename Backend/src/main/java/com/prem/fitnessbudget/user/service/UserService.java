package com.prem.fitnessbudget.user.service;

import com.prem.fitnessbudget.user.dto.UserRequest;
import com.prem.fitnessbudget.user.dto.UserResponse;

import java.util.List;

public interface UserService {

    UserResponse createUser(UserRequest request);

    UserResponse getUserById(Long id);

    List<UserResponse> getAllUsers();

    UserResponse updateUser(Long id ,UserRequest request);

    void deleteUser(Long id);
}
