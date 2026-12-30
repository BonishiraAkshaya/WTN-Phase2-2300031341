package com.agriconnect.inventory.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateStockRequest(
        @NotNull(message = "availableQty is required")
        @Min(value = 0, message = "Available quantity cannot be negative")
        Integer availableQty,

        @Min(value = 1, message = "Low-stock threshold must be at least 1")
        Integer lowStockThreshold,

        @Size(max = 200)
        String note
) {
}
