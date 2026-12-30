package com.agriconnect.farmer.controller;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.farmer.dto.*;
import com.agriconnect.farmer.exception.ApiException;
import com.agriconnect.farmer.service.FarmerProfileService;
import io.jsonwebtoken.Claims;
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

@RestController
@RequestMapping("/api/farmers")
@Tag(name = "Farmers", description = "Farmer profiles, public storefront cards, and Admin verification workflow")
public class FarmerController {

    private final FarmerProfileService service;
    private final String internalServiceToken;

    public FarmerController(
            FarmerProfileService service,
            @Value("${security.internal.token}") String internalServiceToken
    ) {
        this.service = service;
        this.internalServiceToken = internalServiceToken;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Farmer: get own farm profile")
    public ResponseEntity<FarmerProfileResponse> getMyProfile(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        Claims claims = (Claims) auth.getDetails();
        return ResponseEntity.ok(service.getOrCreateMyProfile(
                userId, claims.get("email", String.class), claims.get("name", String.class)));
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Farmer: update own farm profile and details")
    public ResponseEntity<FarmerProfileResponse> updateMyProfile(
            Authentication auth,
            @Valid @RequestBody UpdateFarmerProfileRequest request
    ) {
        Long userId = (Long) auth.getPrincipal();
        Claims claims = (Claims) auth.getDetails();
        return ResponseEntity.ok(service.updateMyProfile(userId, claims.get("email", String.class), request));
    }

    @GetMapping("/{id}/public")
    @Operation(summary = "Public: view basic farmer storefront profile")
    public ResponseEntity<PublicFarmerResponse> getPublicProfile(@PathVariable Long id) {
        return ResponseEntity.ok(service.getPublicProfile(id));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: list farmers with optional status filter")
    public ResponseEntity<List<FarmerProfileResponse>> listForAdmin(
            @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(service.listForAdmin(status));
    }

    @PatchMapping("/admin/{id}/verification")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: approve, reject, or suspend a farmer")
    public ResponseEntity<FarmerProfileResponse> updateVerification(
            @PathVariable Long id,
            @Valid @RequestBody FarmerVerificationRequest request,
            Authentication auth
    ) {
        return ResponseEntity.ok(service.updateVerification(id, request, (Long) auth.getPrincipal()));
    }

    @GetMapping("/internal/by-user/{userId}")
    @Operation(hidden = true)
    public ResponseEntity<FarmerProfileResponse> internalByUser(
            @PathVariable Long userId,
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        if (token == null || !MessageDigest.isEqual(
                token.getBytes(StandardCharsets.UTF_8),
                internalServiceToken.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid internal service token.");
        }
        return ResponseEntity.ok(service.getByUserId(userId));
    }

    @GetMapping("/internal/{farmerId}")
    @Operation(hidden = true)
    public ResponseEntity<FarmerProfileResponse> internalById(
            @PathVariable Long farmerId,
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        if (token == null || !MessageDigest.isEqual(
                token.getBytes(StandardCharsets.UTF_8),
                internalServiceToken.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid internal service token.");
        }
        return ResponseEntity.ok(service.getByFarmerId(farmerId));
    }
}
