
package com.prem.fitnessbudget.auth.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prem.fitnessbudget.auth.entity.RefreshToken;
import com.prem.fitnessbudget.auth.exceptions.InvalidRefreshTokenException;
import com.prem.fitnessbudget.auth.repository.RefreshTokenRepository;
import com.prem.fitnessbudget.security.JwtProperties;
import com.prem.fitnessbudget.user.entity.User;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtProperties jwtProperties;

    private final SecureRandom secureRandom = new SecureRandom();

    public String generateRefreshToken() {

        byte[] randomBytes = new byte[32];

        secureRandom.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    public String hashToken(String token) {

        try {
            MessageDigest messageDigest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hashedBytes = messageDigest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hashedBytes);

        } catch (NoSuchAlgorithmException exception) {

            throw new IllegalStateException(
                    "SHA-256 algorithm is unavailable",
                    exception
            );
        }
    }

    @Transactional
    public String createRefreshToken(User user) {

        String rawToken = generateRefreshToken();

        RefreshToken refreshToken = new RefreshToken();

        refreshToken.setTokenHash(hashToken(rawToken));
        refreshToken.setUser(user);
        refreshToken.setExpiryDate(
                LocalDateTime.now().plusNanos(
                        jwtProperties.getRefreshTokenExpiration()
                                * 1_000_000L
                )
        );
        refreshToken.setRevoked(false);

        refreshTokenRepository.save(refreshToken);

        return rawToken;
    }

    public RefreshToken verifyRefreshToken(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            throw new InvalidRefreshTokenException(
                    "Refresh token is required"
            );
        }

        String tokenHash = hashToken(rawToken);

        RefreshToken refreshToken = refreshTokenRepository
                .findByTokenHashForUpdate(tokenHash)
                .orElseThrow(() -> new InvalidRefreshTokenException(
                        "Invalid refresh token"
                ));

        if (refreshToken.isRevoked()) {
            throw new InvalidRefreshTokenException(
                    "Refresh token has been revoked"
            );
        }

        if (!refreshToken.getExpiryDate().isAfter(LocalDateTime.now())) {
            throw new InvalidRefreshTokenException(
                    "Refresh token has expired"
            );
        }

        return refreshToken;
    }

    @Transactional
    public RotatedRefreshToken rotateRefreshToken(String rawToken) {

        // Validate and lock the existing refresh token.
        RefreshToken existingToken = verifyRefreshToken(rawToken);

        // Retrieve the associated user.
        User user = existingToken.getUser();

        // Revoke the old refresh token.
        existingToken.setRevoked(true);

        refreshTokenRepository.save(existingToken);

        // Generate and persist a replacement token.
        String newRawToken = createRefreshToken(user);

        return new RotatedRefreshToken(user, newRawToken);
    }

    @Transactional
    public void revokeRefreshToken(String rawToken, Long userId) {

        if (rawToken == null || rawToken.isBlank()) {
            throw new InvalidRefreshTokenException(
                    "Refresh token is required"
            );
        }

        String tokenHash = hashToken(rawToken);

        RefreshToken refreshToken = refreshTokenRepository
                .findByTokenHashForUpdate(tokenHash)
                .orElseThrow(() -> new InvalidRefreshTokenException(
                        "Invalid refresh token"
                ));

        if (!Objects.equals(refreshToken.getUser().getId(), userId)) {
            throw new InvalidRefreshTokenException(
                    "Invalid refresh token"
            );
        }

        if (!refreshToken.isRevoked()) {
            refreshToken.setRevoked(true);
        }
    }
}
