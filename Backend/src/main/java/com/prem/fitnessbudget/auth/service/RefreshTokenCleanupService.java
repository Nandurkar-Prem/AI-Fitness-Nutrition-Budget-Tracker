package com.prem.fitnessbudget.auth.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.prem.fitnessbudget.auth.repository.RefreshTokenRepository;

@Service
public class RefreshTokenCleanupService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final int retentionDays;

    public RefreshTokenCleanupService(
            RefreshTokenRepository refreshTokenRepository,
            @Value("${jwt.refresh-token-retention-days:30}") int retentionDays) {

        this.refreshTokenRepository = refreshTokenRepository;
        this.retentionDays = retentionDays;
    }

    @Transactional
    public int cleanupInactiveRefreshTokenFamilies() {

        LocalDateTime cutoffDate = LocalDateTime.now()
                .minusDays(retentionDays);

        List<String> eligibleFamilyIds =
                refreshTokenRepository.findCleanupEligibleFamilyIds(cutoffDate);

        for (String familyId : eligibleFamilyIds) {
            refreshTokenRepository.deleteAllByFamilyId(familyId);
        }

        return eligibleFamilyIds.size();
    }
}