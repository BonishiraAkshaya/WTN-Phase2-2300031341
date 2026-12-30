package com.agriconnect.auth.security;

import com.agriconnect.auth.entity.Role;
import com.agriconnect.auth.entity.User;
import com.agriconnect.auth.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class JwtAuthenticationFilterTest {

    @AfterEach
    void cleanup() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void disabledUserCannotUseExistingJwtAccessToken() throws Exception {
        JwtService jwtService = new JwtService("test-auth-service-jwt-secret-key-minimum-32-bytes", 3600000L, 604800000L);
        UserRepository userRepo = mock(UserRepository.class);
        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(
                jwtService, userRepo, new ObjectMapper().findAndRegisterModules());

        User disabledUser = new User();
        disabledUser.setId(42L);
        disabledUser.setEmail("disabled@example.com");
        disabledUser.setRole(Role.CUSTOMER);
        disabledUser.setEnabled(false);

        String token = jwtService.generateAccessToken(disabledUser);
        when(userRepo.findById(42L)).thenReturn(Optional.of(disabledUser));

        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/auth/me");
        req.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        MockHttpServletResponse res = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(req, res, chain);

        assertEquals(403, res.getStatus());
        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(chain, never()).doFilter(any(), any());
    }

    @Test
    void loggedOutUserTokenRevokedBeforeLogoutCannotAccessProtectedEndpoint() throws Exception {
        JwtService jwtService = new JwtService("test-auth-service-jwt-secret-key-minimum-32-bytes", 3600000L, 604800000L);
        UserRepository userRepo = mock(UserRepository.class);
        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(
                jwtService, userRepo, new ObjectMapper().findAndRegisterModules());

        User user = new User();
        user.setId(43L);
        user.setEmail("user43@example.com");
        user.setRole(Role.CUSTOMER);
        user.setEnabled(true);

        String token = jwtService.generateAccessToken(user);
        user.setTokensRevokedAt(java.time.Instant.now().plusSeconds(5));
        when(userRepo.findById(43L)).thenReturn(Optional.of(user));

        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/auth/me");
        req.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        MockHttpServletResponse res = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(req, res, chain);

        assertEquals(401, res.getStatus());
        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(chain, never()).doFilter(any(), any());
    }
}
