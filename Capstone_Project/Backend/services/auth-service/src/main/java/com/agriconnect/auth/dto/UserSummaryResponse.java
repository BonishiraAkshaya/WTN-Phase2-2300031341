package com.agriconnect.auth.dto;

import java.time.Instant;

public record UserSummaryResponse(
        Long id,
        String email,
        String fullName,
        String role,
        boolean enabled,
        Instant createdAt
) {
}
