
package com.prem.fitnessbudget.auth.service;

import com.prem.fitnessbudget.auth.exceptions.EmailAlreadyExistsException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prem.fitnessbudget.auth.dto.AuthResponse;
import com.prem.fitnessbudget.auth.dto.LoginRequest;
import com.prem.fitnessbudget.auth.dto.RegisterRequest;
import com.prem.fitnessbudget.security.JwtProperties;
import com.prem.fitnessbudget.security.JwtService;
import com.prem.fitnessbudget.security.NutriBudgetUserPrincipal;
import com.prem.fitnessbudget.user.entity.Role;
import com.prem.fitnessbudget.user.entity.User;
import com.prem.fitnessbudget.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final JwtProperties jwtProperties;

    @Transactional
    public AuthResponse register(RegisterRequest request) {

        String email = request.email().trim().toLowerCase();

        if (userRepository.findByEmail(email).isPresent()) {
            throw new EmailAlreadyExistsException(
                    "An account with this email already exists"
            );
        }

        User user = new User();

        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(Role.USER);

        User savedUser;

        try {
            savedUser = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException exception) {
            throw new EmailAlreadyExistsException(
                    "An account with this email already exists"
            );
        }

        NutriBudgetUserPrincipal principal =
                new NutriBudgetUserPrincipal(savedUser);

        return generateAuthResponse(principal);
    }

    public AuthResponse login(LoginRequest request) {

        String email = request.email().trim().toLowerCase();

        var authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email,
                        request.password()
                )
        );

        NutriBudgetUserPrincipal principal =
                (NutriBudgetUserPrincipal) authentication.getPrincipal();

        return generateAuthResponse(principal);
    }

    private AuthResponse generateAuthResponse(
            NutriBudgetUserPrincipal principal) {

        String accessToken =
                jwtService.generateAccessToken(principal);

        String refreshToken =
                refreshTokenService.createRefreshToken(
                        getUser(principal.getUserId())
                );

        return new AuthResponse(
                accessToken,
                refreshToken,
                "Bearer",
                jwtProperties.getAccessTokenExpiration()
        );
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user no longer exists"
                ));
    }


    public AuthResponse refreshAccessToken(String rawRefreshToken) {

        // Validate and rotate the existing refresh token.
        RotatedRefreshToken rotatedToken =
                refreshTokenService.rotateRefreshToken(rawRefreshToken);

        // Get the user associated with the refresh token.
        User user = rotatedToken.user();

        // Create the authenticated principal.
        NutriBudgetUserPrincipal principal =
                new NutriBudgetUserPrincipal(user);

        // Generate a new access token.
        String newAccessToken =
                jwtService.generateAccessToken(principal);

        // Return the new token pair.
        return new AuthResponse(
                newAccessToken,
                rotatedToken.rawToken(),
                "Bearer",
                jwtProperties.getAccessTokenExpiration()
        );
    }


    public void logout(String refreshToken, Long userId) {
        refreshTokenService.revokeRefreshToken(refreshToken, userId);
    }

}
