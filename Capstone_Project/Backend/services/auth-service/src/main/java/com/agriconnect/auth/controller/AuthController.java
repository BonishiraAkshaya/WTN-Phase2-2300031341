package com.agriconnect.auth.controller;

import com.agriconnect.auth.dto.*;
import com.agriconnect.auth.exception.ApiException;
import com.agriconnect.auth.service.AuthService;
import com.agriconnect.contracts.security.RoleConstants;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Account registration, login, token refresh, and user status")
public class AuthController {

    private final AuthService authService;
    private final String internalToken;

    public AuthController(
            AuthService authService,
            @Value("${security.internal.token:}") String internalToken
    ) {
        this.authService = authService;
        this.internalToken = internalToken;
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new CUSTOMER or FARMER account")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request,
            @RequestHeader(value = RoleConstants.HEADER_CORRELATION_ID, required = false) String correlationId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request, correlationId));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user and receive JWT access + refresh tokens")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate refresh token and issue new access token")
    public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(authService.refresh(request));
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke all refresh tokens for current user")
    public ResponseEntity<Map<String, String>> logout(Authentication authentication) {
        authService.logout((Long) authentication.getPrincipal());
        return ResponseEntity.ok(Map.of("message", "Logged out successfully."));
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user identity")
    public ResponseEntity<UserSummaryResponse> me(Authentication authentication) {
        return ResponseEntity.ok(authService.getCurrentUser((Long) authentication.getPrincipal()));
    }

    @GetMapping("/admin/users")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: list all registered user accounts")
    public ResponseEntity<List<UserSummaryResponse>> listUsers() {
        return ResponseEntity.ok(authService.listAllUsers());
    }

    @PatchMapping("/admin/users/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: enable or disable a user account")
    public ResponseEntity<UserSummaryResponse> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request,
            Authentication authentication
    ) {
        Long adminId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(authService.updateUserStatus(id, request.enabled(), adminId));
    }

    @GetMapping("/internal/users/{id}/status")
    @Operation(hidden = true)
    public ResponseEntity<Map<String, Object>> internalUserStatus(
            @PathVariable Long id,
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        if (internalToken == null || internalToken.isBlank() || token == null || !MessageDigest.isEqual(
                token.getBytes(StandardCharsets.UTF_8),
                internalToken.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid internal service token.");
        }
        var state = authService.getAccountSessionState(id);
        return ResponseEntity.ok(Map.of(
                "userId", id,
                "enabled", state.enabled(),
                "tokensRevokedBeforeMs", state.tokensRevokedBeforeMs()
        ));
    }
}
