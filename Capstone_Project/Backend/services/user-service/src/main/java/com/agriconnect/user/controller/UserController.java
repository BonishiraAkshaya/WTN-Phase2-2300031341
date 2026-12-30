package com.agriconnect.user.controller;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.user.dto.*;
import com.agriconnect.user.exception.ApiException;
import com.agriconnect.user.service.UserProfileService;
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
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Users", description = "Customer profile and delivery address endpoints")
public class UserController {

    private final UserProfileService profileService;
    private final String internalServiceToken;

    public UserController(
            UserProfileService profileService,
            @Value("${security.internal.token}") String internalServiceToken
    ) {
        this.profileService = profileService;
        this.internalServiceToken = internalServiceToken;
    }

    @GetMapping("/me")
    @Operation(summary = "Retrieve authenticated user's profile")
    public ResponseEntity<ProfileResponse> getMyProfile(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        Claims claims = (Claims) auth.getDetails();
        return ResponseEntity.ok(profileService.getOrCreateProfile(
                userId, claims.get("email", String.class), claims.get("name", String.class)));
    }

    @PutMapping("/me")
    @Operation(summary = "Update authenticated user's profile")
    public ResponseEntity<ProfileResponse> updateMyProfile(
            Authentication auth,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        Long userId = (Long) auth.getPrincipal();
        Claims claims = (Claims) auth.getDetails();
        return ResponseEntity.ok(profileService.updateProfile(userId, claims.get("email", String.class), request));
    }

    @GetMapping("/me/addresses")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "List saved delivery addresses")
    public ResponseEntity<List<AddressResponse>> listAddresses(Authentication auth) {
        return ResponseEntity.ok(profileService.listAddresses((Long) auth.getPrincipal()));
    }

    @PostMapping("/me/addresses")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Add a delivery address")
    public ResponseEntity<AddressResponse> createAddress(
            Authentication auth,
            @Valid @RequestBody AddressRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(profileService.createAddress((Long) auth.getPrincipal(), request));
    }

    @PutMapping("/me/addresses/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Update a delivery address owned by the customer")
    public ResponseEntity<AddressResponse> updateAddress(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody AddressRequest request
    ) {
        return ResponseEntity.ok(profileService.updateAddress((Long) auth.getPrincipal(), id, request));
    }

    @DeleteMapping("/me/addresses/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Delete a delivery address owned by the customer")
    public ResponseEntity<Map<String, String>> deleteAddress(Authentication auth, @PathVariable Long id) {
        profileService.deleteAddress((Long) auth.getPrincipal(), id);
        return ResponseEntity.ok(Map.of("message", "Address deleted."));
    }

    @GetMapping("/admin/customers")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: list all customer profiles")
    public ResponseEntity<List<ProfileResponse>> listAllCustomers() {
        return ResponseEntity.ok(profileService.listAllProfiles());
    }

    @GetMapping("/internal/{userId}")
    @Operation(hidden = true)
    public ResponseEntity<ProfileResponse> internalGetProfile(
            @PathVariable Long userId,
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        validateInternalToken(token);
        return ResponseEntity.ok(profileService.getProfileByUserId(userId));
    }

    private void validateInternalToken(String provided) {
        if (provided == null || !MessageDigest.isEqual(
                provided.getBytes(StandardCharsets.UTF_8),
                internalServiceToken.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid internal service token.");
        }
    }
}
