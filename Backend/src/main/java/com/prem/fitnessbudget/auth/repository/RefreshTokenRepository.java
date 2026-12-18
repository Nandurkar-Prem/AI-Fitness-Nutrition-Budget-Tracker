
package com.prem.fitnessbudget.auth.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.prem.fitnessbudget.auth.entity.RefreshToken;

import jakarta.persistence.LockModeType;

@Repository
public interface RefreshTokenRepository
        extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT rt
            FROM RefreshToken rt
            WHERE rt.tokenHash = :tokenHash
            """)
    Optional<RefreshToken> findByTokenHashForUpdate(
            @Param("tokenHash") String tokenHash
    );

    List<RefreshToken> findAllByFamilyId(String familyId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
    UPDATE RefreshToken rt
    SET rt.revoked = true,
        rt.revokedAt = CURRENT_TIMESTAMP
    WHERE rt.familyId = :familyId
    AND rt.revoked = false
""")
    int revokeAllActiveByFamilyId(@Param("familyId") String familyId);

    @Query(value = """
    SELECT rt.family_id
    FROM refresh_tokens rt
    WHERE rt.family_id IS NOT NULL
    GROUP BY rt.family_id
    HAVING
        SUM(
            CASE
                WHEN rt.revoked = 0
                 AND rt.expiry_date > CURRENT_TIMESTAMP
                THEN 1
                ELSE 0
            END
        ) = 0
        AND
        MAX(
            CASE
                WHEN rt.revoked = 1
                THEN COALESCE(rt.revoked_at, rt.expiry_date)
                ELSE rt.expiry_date
            END
        ) <= :cutoffDate
    """, nativeQuery = true)
    List<String> findCleanupEligibleFamilyIds(
            @Param("cutoffDate") java.time.LocalDateTime cutoffDate
    );

    @Modifying
    @Query(value = """
    DELETE FROM refresh_tokens
    WHERE family_id = :familyId
    """, nativeQuery = true)
    int deleteAllByFamilyId(@Param("familyId") String familyId);
}
