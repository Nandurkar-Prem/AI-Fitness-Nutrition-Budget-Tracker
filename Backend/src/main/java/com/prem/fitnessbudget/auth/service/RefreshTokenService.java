
package com.prem.fitnessbudget.auth.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Objects;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.PlatformTransactionManager;

import com.prem.fitnessbudget.auth.entity.RefreshToken;
import com.prem.fitnessbudget.auth.exceptions.InvalidRefreshTokenException;
import com.prem.fitnessbudget.auth.repository.RefreshTokenRepository;
import com.prem.fitnessbudget.security.JwtProperties;
import com.prem.fitnessbudget.user.entity.User;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtProperties jwtProperties;
    private final TransactionTemplate transactionTemplate;

    private final SecureRandom secureRandom = new SecureRandom();

    public RefreshTokenService(
            RefreshTokenRepository refreshTokenRepository,
            JwtProperties jwtProperties,
            PlatformTransactionManager transactionManager
    ) {
        this.refreshTokenRepository = refreshTokenRepository;
        this.jwtProperties = jwtProperties;

        this.transactionTemplate =
                new TransactionTemplate(transactionManager);

        this.transactionTemplate.setPropagationBehavior(
                TransactionDefinition.PROPAGATION_REQUIRES_NEW
        );
    }

    // Generate a cryptographically secure refresh token.
    public String generateRefreshToken() {

        byte[] randomBytes = new byte[32];

        secureRandom.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    // Store only the SHA-256 hash of the raw token.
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

    // Create a new refresh-token family for a login or registration.
    @Transactional
    public String createRefreshToken(User user) {

        String familyId = UUID.randomUUID().toString();

        return createPersistedRefreshToken(user, familyId).rawToken();
    }

    // Verify a refresh token without rotating it.
    @Transactional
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

    // Rotate a refresh token and detect reuse.
    public RotatedRefreshToken rotateRefreshToken(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            throw new InvalidRefreshTokenException(
                    "Refresh token is required"
            );
        }

        String tokenHash = hashToken(rawToken);

        RefreshTokenRotationResult result =
                transactionTemplate.execute(status -> {

                    RefreshToken existingToken = refreshTokenRepository
                            .findByTokenHashForUpdate(tokenHash)
                            .orElseThrow(() -> new InvalidRefreshTokenException(
                                    "Invalid refresh token"
                            ));

                    // A revoked token being presented again indicates reuse.
                    if (existingToken.isRevoked()) {

                        String familyId = existingToken.getFamilyId();

                        if (familyId == null || familyId.isBlank()) {
                            throw new InvalidRefreshTokenException(
                                    "Refresh token has been revoked"
                            );
                        }

                        return RefreshTokenRotationResult.reused(familyId);
                    }

                    if (!existingToken.getExpiryDate()
                            .isAfter(LocalDateTime.now())) {
                        throw new InvalidRefreshTokenException(
                                "Refresh token has expired"
                        );
                    }

                    String familyId = existingToken.getFamilyId();

                    if (familyId == null || familyId.isBlank()) {
                        throw new InvalidRefreshTokenException(
                                "Refresh token does not belong to a valid session"
                        );
                    }

                    User user = existingToken.getUser();

                    CreatedRefreshToken createdToken =
                            createPersistedRefreshToken(user, familyId);

                    existingToken.setRevoked(true);
                    existingToken.setRevokedAt(LocalDateTime.now());
                    existingToken.setReplacedBy(createdToken.entity());

                    refreshTokenRepository.save(existingToken);

                    return RefreshTokenRotationResult.success(
                            new RotatedRefreshToken(
                                    user,
                                    createdToken.rawToken()
                            )
                    );
                });

        if (result == null) {
            throw new IllegalStateException(
                    "Refresh-token rotation returned no result"
            );
        }

        // The rotation transaction has committed before this executes.
        if (result.isReuseDetected()) {

            revokeFamily(result.reusedFamilyId());

            throw new InvalidRefreshTokenException(
                    "Refresh token reuse detected. Session has been revoked."
            );
        }

        return result.rotatedToken();
    }

    // Logout: revoke the entire session family, not other device sessions.
    public void revokeRefreshToken(String rawToken, Long userId) {

        if (rawToken == null || rawToken.isBlank()) {
            throw new InvalidRefreshTokenException(
                    "Refresh token is required"
            );
        }

        String tokenHash = hashToken(rawToken);

        String familyId = transactionTemplate.execute(status -> {

            RefreshToken refreshToken = refreshTokenRepository
                    .findByTokenHashForUpdate(tokenHash)
                    .orElseThrow(() -> new InvalidRefreshTokenException(
                            "Invalid refresh token"
                    ));

            if (!Objects.equals(
                    refreshToken.getUser().getId(),
                    userId
            )) {
                throw new InvalidRefreshTokenException(
                        "Invalid refresh token"
                );
            }

            String tokenFamilyId = refreshToken.getFamilyId();

            // Handle legacy tokens that have no family ID.
            if (tokenFamilyId == null || tokenFamilyId.isBlank()) {
                refreshToken.setRevoked(true);
                refreshToken.setRevokedAt(LocalDateTime.now());

                refreshTokenRepository.save(refreshToken);

                return null;
            }

            return tokenFamilyId;
        });

        if (familyId != null && !familyId.isBlank()) {
            revokeFamily(familyId);
        }
    }

    // Revoke all active tokens belonging to one session family.
    private void revokeFamily(String familyId) {

        transactionTemplate.executeWithoutResult(status ->
                refreshTokenRepository.revokeAllActiveByFamilyId(familyId)
        );
    }

    private CreatedRefreshToken createPersistedRefreshToken(
            User user,
            String familyId
    ) {

        String rawToken = generateRefreshToken();

        RefreshToken refreshToken = new RefreshToken();

        refreshToken.setTokenHash(hashToken(rawToken));
        refreshToken.setUser(user);
        refreshToken.setFamilyId(familyId);
        refreshToken.setExpiryDate(
                LocalDateTime.now().plusNanos(
                        jwtProperties.getRefreshTokenExpiration() * 1_000_000L
                )
        );
        refreshToken.setRevoked(false);

        refreshTokenRepository.save(refreshToken);

        return new CreatedRefreshToken(refreshToken, rawToken);
    }

    private record CreatedRefreshToken(
            RefreshToken entity,
            String rawToken
    ) {}
}
