package com.agriconnect.inventory.dto;

import java.time.Instant;

public record InventoryResponse(
        Long id,
        Long productId,
        Long farmerId,
        String productName,
        Integer availableQty,
        Integer reservedQty,
        Integer lowStockThreshold,
        boolean lowStock,
        boolean inStock,
        Instant updatedAt
) {
}
