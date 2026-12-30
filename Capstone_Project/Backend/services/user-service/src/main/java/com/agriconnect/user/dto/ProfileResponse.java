package com.agriconnect.user.dto;

import java.time.Instant;

public record ProfileResponse(
        Long id,
        Long userId,
        String email,
        String fullName,
        String phone,
        String preferredCategories,
        Instant createdAt,
        Instant updatedAt
) {
}
