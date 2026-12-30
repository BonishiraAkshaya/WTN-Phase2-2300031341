package com.agriconnect.user.dto;

import java.time.Instant;

public record AddressResponse(
        Long id,
        Long userId,
        String label,
        String recipientName,
        String phone,
        String line1,
        String line2,
        String city,
        String state,
        String postalCode,
        boolean isDefault,
        Instant createdAt
) {
}
