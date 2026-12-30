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
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthEventPublisher eventPublisher;

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthEventPublisher eventPublisher
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request, String correlationId) {
        String normalizedEmail = request.email().trim().toLowerCase();
        Role requestedRole = parsePublicRole(request.role());

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(requestedRole);
        user.setEnabled(true);

        User saved = userRepository.save(user);

        eventPublisher.publishUserRegistered(
                saved.getId(),
                saved.getEmail(),
                saved.getRole().name(),
                saved.getFullName(),
                correlationId
        );

        return issueTokens(saved);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        if (!user.isEnabled()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account has been disabled.");
        }

        return issueTokens(user);
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        String tokenHash = jwtService.hashToken(request.refreshToken().trim());
        RefreshToken existing = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token."));

        if (existing.isRevoked() || existing.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token is expired or revoked.");
        }

        User user = userRepository.findById(existing.getUserId())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Account not found."));
        if (!user.isEnabled()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account has been disabled.");
        }

        // Rotate refresh token
        existing.setRevoked(true);
        refreshTokenRepository.save(existing);

        return issueTokens(user);
    }

    @Transactional
    public void logout(Long userId) {
        refreshTokenRepository.revokeAllForUser(userId);
        userRepository.findById(userId).ifPresent(user -> {
            user.setTokensRevokedAt(Instant.now().truncatedTo(ChronoUnit.SECONDS).plusSeconds(1));
            userRepository.save(user);
        });
    }

    public record AccountSessionState(boolean enabled, long tokensRevokedBeforeMs) {}

    @Transactional(readOnly = true)
    public AccountSessionState getAccountSessionState(Long userId) {
        return userRepository.findById(userId)
                .map(u -> new AccountSessionState(
                        u.isEnabled(),
                        u.getTokensRevokedAt() != null ? u.getTokensRevokedAt().toEpochMilli() : 0L))
                .orElse(new AccountSessionState(false, 0L));
    }

    @Transactional(readOnly = true)
    public UserSummaryResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        return toSummary(user);
    }

    @Transactional(readOnly = true)
    public boolean isUserEnabled(Long userId) {
        return userRepository.findById(userId).map(User::isEnabled).orElse(false);
    }

    @Transactional(readOnly = true)
    public List<UserSummaryResponse> listAllUsers() {
        return userRepository.findAll().stream().map(this::toSummary).toList();
    }

    @Transactional
    public UserSummaryResponse updateUserStatus(Long targetUserId, boolean enabled, Long actingAdminId) {
        if (targetUserId.equals(actingAdminId) && !enabled) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Administrators cannot disable their own account.");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        user.setEnabled(enabled);
        if (!enabled) {
            refreshTokenRepository.revokeAllForUser(user.getId());
        }
        return toSummary(userRepository.save(user));
    }

    private Role parsePublicRole(String roleText) {
        String normalized = roleText.trim().toUpperCase();
        if (Role.ADMIN.name().equals(normalized)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Self-registration as ADMIN is not permitted.");
        }
        return switch (normalized) {
            case "CUSTOMER" -> Role.CUSTOMER;
            case "FARMER" -> Role.FARMER;
            default -> throw new ApiException(HttpStatus.BAD_REQUEST, "Role must be CUSTOMER or FARMER.");
        };
    }

    private AuthResponse issueTokens(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefreshToken = jwtService.generateOpaqueRefreshToken();

        RefreshToken refreshEntity = new RefreshToken();
        refreshEntity.setUserId(user.getId());
        refreshEntity.setTokenHash(jwtService.hashToken(rawRefreshToken));
        refreshEntity.setExpiresAt(Instant.now().plusMillis(jwtService.getRefreshExpirationMs()));
        refreshEntity.setRevoked(false);
        refreshTokenRepository.save(refreshEntity);

        return new AuthResponse(
                accessToken,
                rawRefreshToken,
                "Bearer",
                jwtService.getAccessExpirationMs(),
                toSummary(user)
        );
    }

    private UserSummaryResponse toSummary(User user) {
        return new UserSummaryResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole().name(),
                user.isEnabled(),
                user.getCreatedAt()
        );
    }
}
