
package com.prem.fitnessbudget.user.service;

import java.util.List;

import com.prem.fitnessbudget.user.dto.UserResponse;
import com.prem.fitnessbudget.user.dto.UserUpdateRequest;

public interface UserService {

    UserResponse getUserById(Long id);

    List<UserResponse> getAllUsers();

    UserResponse updateUser(Long id, UserUpdateRequest request);

    void deleteUser(Long id);
}
