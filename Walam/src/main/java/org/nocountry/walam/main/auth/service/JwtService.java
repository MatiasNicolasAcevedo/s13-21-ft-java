package org.nocountry.walam.main.auth.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import javax.crypto.SecretKey;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

/** Emite y valida los tokens de sesión (JWT firmado con HS256). */
@Service
public class JwtService {

    private final SecretKey key;
    private final Duration expiration;

    public JwtService(JwtProperties properties) {
        this.key = Keys.hmacShaKeyFor(properties.keyBytes());
        this.expiration = properties.expiration();
    }

    public String getToken(UserDetails userDetails) {
        return issueToken(userDetails.getUsername(), Instant.now());
    }

    String issueToken(String username, Instant issuedAt) {
        return Jwts.builder()
                .subject(username)
                .issuedAt(Date.from(issuedAt))
                .expiration(Date.from(issuedAt.plus(expiration)))
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }

    /** Un token vencido o con otra firma lanza {@link io.jsonwebtoken.JwtException}. */
    public boolean isTokenValid(String token, UserDetails userDetails) {
        String username = getUsernameFromToken(token);
        return username != null && username.equals(userDetails.getUsername());
    }

    /** @return el usuario del token, o {@code null} si no hay token */
    public String getUsernameFromToken(String token) {
        return StringUtils.hasText(token) ? parse(token).getSubject() : null;
    }

    private Claims parse(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}
