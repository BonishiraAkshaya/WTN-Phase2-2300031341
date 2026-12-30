package com.agriconnect.notification.dto;

import java.time.Instant;

public record NotificationResponse(
        Long id,
        String type,
        String title,
        String message,
        String referenceType,
        String referenceId,
        boolean read,
        Instant createdAt
) {}
