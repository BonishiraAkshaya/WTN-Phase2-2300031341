package com.agriconnect.inventory.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record ReserveStockRequest(
        @NotNull Long orderId,
        @NotEmpty @Valid List<LineItem> items
) {
    public record LineItem(
            @NotNull Long productId,
            @NotNull @Min(1) Integer quantity
    ) {}
}
