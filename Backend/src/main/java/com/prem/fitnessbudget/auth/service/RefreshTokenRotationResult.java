
package com.prem.fitnessbudget.auth.service;

public record RefreshTokenRotationResult(
        RotatedRefreshToken rotatedToken,
        String reusedFamilyId
) {

    public static RefreshTokenRotationResult success(
            RotatedRefreshToken token
    ) {
        return new RefreshTokenRotationResult(token, null);
    }

    public static RefreshTokenRotationResult reused(
            String familyId
    ) {
        return new RefreshTokenRotationResult(null, familyId);
    }

    public boolean isReuseDetected() {
        return reusedFamilyId != null;
    }
}
