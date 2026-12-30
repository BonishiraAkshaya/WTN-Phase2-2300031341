package com.agriconnect.farmer.dto;

public record PublicFarmerResponse(
        Long id,
        String farmName,
        String ownerName,
        String district,
        String state,
        String bio,
        String verificationStatus
) {
}
