package com.agriconnect.farmer.dto;

import java.time.Instant;

public record FarmerProfileResponse(
        Long id,
        Long userId,
        String email,
        String farmName,
        String ownerName,
        String phone,
        String district,
        String state,
        String address,
        String bio,
        String verificationStatus,
        String rejectionReason,
        Long verifiedByAdminId,
        Instant verifiedAt,
        Instant createdAt,
        Instant updatedAt
) {
}
