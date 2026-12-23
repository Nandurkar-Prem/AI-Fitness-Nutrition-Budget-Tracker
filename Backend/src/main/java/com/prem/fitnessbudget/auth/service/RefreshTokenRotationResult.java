package com.prem.fitnessbudget.auth.service;

public record RefreshTokenRotationResult(
        RotatedRefreshToken rotatedToken,
        String reusedFamilyId,
        String expiredFamilyId
) {

    public static RefreshTokenRotationResult success(
            RotatedRefreshToken token
    ) {
        return new RefreshTokenRotationResult(token, null, null);
    }

    public static RefreshTokenRotationResult reused(
            String familyId
    ) {
        return new RefreshTokenRotationResult(null, familyId, null);
    }

    public static RefreshTokenRotationResult expiredSession(
            String familyId
    ) {
        return new RefreshTokenRotationResult(null, null, familyId);
    }

    public boolean isReuseDetected() {
        return reusedFamilyId != null;
    }

    public boolean isSessionExpired() {
        return expiredFamilyId != null;
    }
}