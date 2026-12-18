package com.prem.fitnessbudget.auth.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class RefreshTokenCleanupScheduler {

    private static final Logger log =
            LoggerFactory.getLogger(RefreshTokenCleanupScheduler.class);

    private final RefreshTokenCleanupService cleanupService;

    public RefreshTokenCleanupScheduler(
            RefreshTokenCleanupService cleanupService) {
        this.cleanupService = cleanupService;
    }

    @Scheduled(
            cron = "${jwt.refresh-token-cleanup-cron:0 0 3 * * *}",
            zone = "${jwt.refresh-token-cleanup-timezone:Asia/Kolkata}"
    )
    public void cleanupRefreshTokens() {
        int deletedFamilies =
                cleanupService.cleanupInactiveRefreshTokenFamilies();

        log.info("Refresh token cleanup completed. Deleted families: {}",
                deletedFamilies);
    }
}