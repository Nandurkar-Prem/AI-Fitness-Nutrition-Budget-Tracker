package com.prem.fitnessbudget.auth.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Objects;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import com.prem.fitnessbudget.auth.entity.RefreshToken;
import com.prem.fitnessbudget.auth.exceptions.InvalidRefreshTokenException;
import com.prem.fitnessbudget.auth.repository.RefreshTokenRepository;
import com.prem.fitnessbudget.security.JwtProperties;
import com.prem.fitnessbudget.user.entity.User;

@Service
public class RefreshTokenService {

    private static final Duration MAX_SESSION_DURATION = Duration.ofHours(24);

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
        LocalDateTime now = LocalDateTime.now();

        return createPersistedRefreshToken(user, familyId, now).rawToken();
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

        LocalDateTime now = LocalDateTime.now();

        if (!refreshToken.getExpiryDate().isAfter(now)) {
            throw new InvalidRefreshTokenException(
                    "Refresh token has expired"
            );
        }

        LocalDateTime sessionStartedAt = resolveSessionStartedAt(refreshToken);
        if (sessionStartedAt != null
                && !now.isBefore(sessionStartedAt.plus(MAX_SESSION_DURATION))) {
            throw new InvalidRefreshTokenException(
                    "Session has expired. Please sign in again."
            );
        }

        return refreshToken;
    }

    // Rotate a refresh token and detect reuse, while enforcing the 24-hour session cap.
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

                    String familyId = existingToken.getFamilyId();

                    // A revoked token being presented again indicates reuse.
                    if (existingToken.isRevoked()) {
                        if (familyId == null || familyId.isBlank()) {
                            throw new InvalidRefreshTokenException(
                                    "Refresh token has been revoked"
                            );
                        }

                        return RefreshTokenRotationResult.reused(familyId);
                    }

                    LocalDateTime now = LocalDateTime.now();

                    if (!existingToken.getExpiryDate().isAfter(now)) {
                        throw new InvalidRefreshTokenException(
                                "Refresh token has expired"
                        );
                    }

                    if (familyId == null || familyId.isBlank()) {
                        throw new InvalidRefreshTokenException(
                                "Refresh token does not belong to a valid session"
                        );
                    }

                    LocalDateTime sessionStartedAt = resolveSessionStartedAt(existingToken);
                    if (sessionStartedAt != null
                            && !now.isBefore(sessionStartedAt.plus(MAX_SESSION_DURATION))) {
                        existingToken.setRevoked(true);
                        existingToken.setRevokedAt(now);
                        refreshTokenRepository.save(existingToken);

                        return RefreshTokenRotationResult.expiredSession(familyId);
                    }

                    User user = existingToken.getUser();

                    CreatedRefreshToken createdToken =
                            createPersistedRefreshToken(user, familyId, sessionStartedAt);

                    existingToken.setRevoked(true);
                    existingToken.setRevokedAt(now);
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

        if (result.isSessionExpired()) {
            if (result.expiredFamilyId() != null && !result.expiredFamilyId().isBlank()) {
                revokeFamily(result.expiredFamilyId());
            }

            throw new InvalidRefreshTokenException(
                    "Session has expired. Please sign in again."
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

    private LocalDateTime resolveSessionStartedAt(RefreshToken token) {
        if (token.getSessionStartedAt() != null) {
            return token.getSessionStartedAt();
        }
        return token.getCreatedAt();
    }

    private CreatedRefreshToken createPersistedRefreshToken(
            User user,
            String familyId,
            LocalDateTime sessionStartedAt
    ) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime anchor = sessionStartedAt != null ? sessionStartedAt : now;
        LocalDateTime maxSessionExpiry = anchor.plus(MAX_SESSION_DURATION);
        LocalDateTime configuredExpiry = now.plus(
                Duration.ofMillis(jwtProperties.getRefreshTokenExpiration())
        );
        LocalDateTime effectiveExpiry = configuredExpiry.isBefore(maxSessionExpiry)
                ? configuredExpiry
                : maxSessionExpiry;

        String rawToken = generateRefreshToken();

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setTokenHash(hashToken(rawToken));
        refreshToken.setUser(user);
        refreshToken.setFamilyId(familyId);
        refreshToken.setSessionStartedAt(anchor);
        refreshToken.setExpiryDate(effectiveExpiry);
        refreshToken.setRevoked(false);

        refreshTokenRepository.save(refreshToken);

        return new CreatedRefreshToken(refreshToken, rawToken);
    }

    private record CreatedRefreshToken(
            RefreshToken entity,
            String rawToken
    ) {}
}