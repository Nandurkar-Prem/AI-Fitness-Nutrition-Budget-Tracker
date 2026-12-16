
package com.prem.fitnessbudget.auth.controller;

import com.prem.fitnessbudget.auth.dto.AuthResponse;
import com.prem.fitnessbudget.auth.dto.LoginRequest;
import com.prem.fitnessbudget.auth.dto.RefreshTokenRequest;
import com.prem.fitnessbudget.auth.dto.RegisterRequest;
import com.prem.fitnessbudget.auth.service.AuthService;
import com.prem.fitnessbudget.security.NutriBudgetUserPrincipal;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        AuthResponse response = authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(
            @Valid @RequestBody RefreshTokenRequest request) {

        AuthResponse response =
                authService.refreshAccessToken(request.refreshToken());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @Valid @RequestBody RefreshTokenRequest request,
            @AuthenticationPrincipal NutriBudgetUserPrincipal principal) {

        authService.logout(
                request.refreshToken(),
                principal.getUserId()
        );

        return ResponseEntity.noContent().build();
    }
}
