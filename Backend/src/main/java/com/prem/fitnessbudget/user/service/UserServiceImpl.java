
package com.prem.fitnessbudget.user.service;

import com.prem.fitnessbudget.auth.exceptions.EmailAlreadyExistsException;
import com.prem.fitnessbudget.user.dto.UserResponse;
import com.prem.fitnessbudget.user.dto.UserUpdateRequest;
import com.prem.fitnessbudget.user.entity.User;
import com.prem.fitnessbudget.user.exception.UserNotFoundException;
import com.prem.fitnessbudget.user.repository.UserRepository;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    public UserServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // USER can access their own profile.
    // ADMIN can access any user's profile.
    @Override
    @PreAuthorize("hasRole('ADMIN') or #p0 == authentication.principal.userId")
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));

        return mapToResponse(user);
    }

    // Only ADMIN can retrieve all users.
    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // USER can update their own profile.
    // ADMIN can update any user's profile.
    @Override
    @PreAuthorize("hasRole('ADMIN') or #p0 == authentication.principal.userId")
    public UserResponse updateUser(Long id, UserUpdateRequest request) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));

        String normalizedEmail = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmailAndIdNot(normalizedEmail, id)) {
            throw new EmailAlreadyExistsException(
                    "Email is already registered: " + normalizedEmail
            );
        }

        user.setName(request.name().trim());
        user.setEmail(normalizedEmail);

        User updatedUser = userRepository.save(user);

        return mapToResponse(updatedUser);
    }

    // Only ADMIN can delete users.
    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteUser(Long id) {

        if (!userRepository.existsById(id)) {
            throw new UserNotFoundException(id);
        }

        userRepository.deleteById(id);
    }

    private UserResponse mapToResponse(User user) {

        UserResponse userResponse = new UserResponse();

        userResponse.setId(user.getId());
        userResponse.setName(user.getName());
        userResponse.setEmail(user.getEmail());
        userResponse.setRole(user.getRole());
        userResponse.setCreatedAt(user.getCreatedAt());
        userResponse.setUpdatedAt(user.getUpdatedAt());

        return userResponse;
    }
}
