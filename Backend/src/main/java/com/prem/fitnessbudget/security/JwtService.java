
package com.prem.fitnessbudget.security;

import java.util.Date;
import java.util.Objects;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private static final String USER_ID_CLAIM = "userId";
    private static final String TOKEN_TYPE_CLAIM = "tokenType";
    private static final String ACCESS_TOKEN_TYPE = "ACCESS";

    private final JwtProperties jwtProperties;
    private final SecretKey signingKey;

    public JwtService(JwtProperties jwtProperties) {

        this.jwtProperties = jwtProperties;

        byte[] keyBytes = Decoders.BASE64.decode(
                jwtProperties.getSecret()
        );

        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
    }

    // Generate JWT Access Token
    public String generateAccessToken(
            NutriBudgetUserPrincipal principal) {

        Date issuedAt = new Date();

        Date expiration = new Date(
                issuedAt.getTime()
                        + jwtProperties.getAccessTokenExpiration()
        );

        return Jwts.builder()

                .subject(principal.getEmail())

                .claim(USER_ID_CLAIM, principal.getUserId())

                .claim(TOKEN_TYPE_CLAIM, ACCESS_TOKEN_TYPE)

                .issuedAt(issuedAt)

                .expiration(expiration)

                .signWith(signingKey, Jwts.SIG.HS256)

                .compact();
    }

    // Extract email from JWT
    public String extractUsername(String token) {

        return extractAllClaims(token).getSubject();
    }

    // Validate JWT
    public boolean isTokenValid(
            String token,
            NutriBudgetUserPrincipal principal) {

        try {

            Claims claims = extractAllClaims(token);

            String username = claims.getSubject();

            String tokenType = claims.get(
                    TOKEN_TYPE_CLAIM,
                    String.class
            );

            Long tokenUserId = claims.get(
                    USER_ID_CLAIM,
                    Long.class
            );

            return Objects.equals(username, principal.getEmail())
                    && Objects.equals(tokenUserId, principal.getUserId())
                    && ACCESS_TOKEN_TYPE.equals(tokenType);

        } catch (JwtException | IllegalArgumentException exception) {

            return false;
        }
    }

    // Extract all claims after signature verification
    private Claims extractAllClaims(String token) {

        return Jwts.parser()

                .verifyWith(signingKey)

                .build()

                .parseSignedClaims(token)

                .getPayload();
    }
}
