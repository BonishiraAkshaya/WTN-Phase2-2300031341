package com.agriconnect.gateway.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;

class GatewayJwtValidatorTest {

    private static final String SECRET = "test-secret-key-for-agriconnect-gateway-at-least-32-bytes";

    @Test
    void validatesSignedTokenAndExtractsClaims() {
        GatewayJwtValidator validator = new GatewayJwtValidator(SECRET);
        String token = Jwts.builder()
                .subject("42")
                .claim("email", "buyer@example.com")
                .claim("role", "CUSTOMER")
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(300)))
                .signWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .compact();

        Claims claims = validator.parseAndValidate(token);
        assertEquals("42", claims.getSubject());
        assertEquals("CUSTOMER", claims.get("role", String.class));
    }

    @Test
    void rejectsTamperedToken() {
        GatewayJwtValidator validator = new GatewayJwtValidator(SECRET);
        assertThrows(JwtException.class, () -> validator.parseAndValidate("invalid.jwt.token"));
    }

    @Test
    void rejectsShortSecret() {
        assertThrows(IllegalStateException.class, () -> new GatewayJwtValidator("too-short"));
    }
}
