package com.agriconnect.auth.service;

import com.agriconnect.auth.dto.*;
import com.agriconnect.auth.entity.RefreshToken;
import com.agriconnect.auth.entity.Role;
import com.agriconnect.auth.entity.User;
import com.agriconnect.auth.exception.ApiException;
import com.agriconnect.auth.kafka.AuthEventPublisher;
import com.agriconnect.auth.repository.RefreshTokenRepository;
import com.agriconnect.auth.repository.UserRepository;
import com.agriconnect.auth.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private AuthEventPublisher eventPublisher;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder(4);
        jwtService = new JwtService("test-auth-service-jwt-secret-key-minimum-32-bytes", 3600000L, 604800000L);
        authService = new AuthService(userRepository, refreshTokenRepository, passwordEncoder, jwtService, eventPublisher);
    }

    @Test
    void registerCustomerSucceedsAndPublishesEvent() {
        when(userRepository.existsByEmailIgnoreCase("buyer@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });

        AuthResponse res = authService.register(
                new RegisterRequest("Priya Kumar", "buyer@example.com", "StrongPass#1", "CUSTOMER"),
                "corr-1"
        );

        assertNotNull(res.accessToken());
        assertNotNull(res.refreshToken());
        assertEquals("CUSTOMER", res.user().role());
        verify(eventPublisher).publishUserRegistered(10L, "buyer@example.com", "CUSTOMER", "Priya Kumar", "corr-1");
        verify(refreshTokenRepository).save(any(RefreshToken.class));
    }

    @Test
    void registerBlocksAdminSelfRegistration() {
        ApiException ex = assertThrows(ApiException.class, () ->
                authService.register(new RegisterRequest("Bad Actor", "evil@example.com", "StrongPass#1", "ADMIN"), "corr-2"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        verify(userRepository, never()).save(any());
        verifyNoInteractions(eventPublisher);
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmailIgnoreCase("dup@example.com")).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class, () ->
                authService.register(new RegisterRequest("Dup User", "dup@example.com", "StrongPass#1", "FARMER"), "corr-3"));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(userRepository, never()).save(any());
    }

    @Test
    void loginSuccessReturnsTokens() {
        User user = new User();
        user.setId(7L);
        user.setEmail("farmer@example.com");
        user.setFullName("Raju Farms");
        user.setPasswordHash(passwordEncoder.encode("FarmPass#9"));
        user.setRole(Role.FARMER);
        user.setEnabled(true);

        when(userRepository.findByEmailIgnoreCase("farmer@example.com")).thenReturn(Optional.of(user));

        AuthResponse res = authService.login(new LoginRequest("farmer@example.com", "FarmPass#9"));
        assertEquals("Bearer", res.tokenType());
        assertEquals("FARMER", res.user().role());
        assertNotNull(jwtService.parseAndValidate(res.accessToken()));
    }

    @Test
    void loginRejectsWrongPassword() {
        User user = new User();
        user.setId(7L);
        user.setEmail("farmer@example.com");
        user.setPasswordHash(passwordEncoder.encode("FarmPass#9"));
        user.setRole(Role.FARMER);
        user.setEnabled(true);

        when(userRepository.findByEmailIgnoreCase("farmer@example.com")).thenReturn(Optional.of(user));

        ApiException ex = assertThrows(ApiException.class, () ->
                authService.login(new LoginRequest("farmer@example.com", "WrongPass#1")));
        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
    }

    @Test
    void loginRejectsDisabledAccount() {
        User user = new User();
        user.setId(8L);
        user.setEmail("disabled@example.com");
        user.setPasswordHash(passwordEncoder.encode("FarmPass#9"));
        user.setRole(Role.CUSTOMER);
        user.setEnabled(false);

        when(userRepository.findByEmailIgnoreCase("disabled@example.com")).thenReturn(Optional.of(user));

        ApiException ex = assertThrows(ApiException.class, () ->
                authService.login(new LoginRequest("disabled@example.com", "FarmPass#9")));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void refreshRotatesTokenSuccessfully() {
        String raw = "sample-refresh-token";
        RefreshToken stored = new RefreshToken();
        stored.setUserId(10L);
        stored.setTokenHash(jwtService.hashToken(raw));
        stored.setExpiresAt(Instant.now().plusSeconds(3600));
        stored.setRevoked(false);

        User user = new User();
        user.setId(10L);
        user.setEmail("buyer@example.com");
        user.setFullName("Priya Kumar");
        user.setRole(Role.CUSTOMER);
        user.setEnabled(true);

        when(refreshTokenRepository.findByTokenHash(stored.getTokenHash())).thenReturn(Optional.of(stored));
        when(userRepository.findById(10L)).thenReturn(Optional.of(user));

        AuthResponse res = authService.refresh(new RefreshTokenRequest(raw));
        assertTrue(stored.isRevoked());
        assertNotNull(res.accessToken());
        verify(refreshTokenRepository, times(2)).save(any(RefreshToken.class));
    }
}
