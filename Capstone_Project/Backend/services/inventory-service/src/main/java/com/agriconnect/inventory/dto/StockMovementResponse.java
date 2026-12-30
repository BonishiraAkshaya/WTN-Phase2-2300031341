package com.agriconnect.inventory.dto;

import java.time.Instant;

public record StockMovementResponse(
        Long id,
        String movementType,
        Integer quantityDelta,
        String referenceId,
        String note,
        Instant createdAt
) {
}
