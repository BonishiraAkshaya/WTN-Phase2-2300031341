package com.agriconnect.contracts.events;

/**
 * Emitted by InventoryService when available stock drops to or below the low-stock threshold.
 */
public record InventoryLowStockEvent(
        Long productId,
        Long farmerId,
        String productName,
        Integer availableQty,
        Integer lowStockThreshold
) {
}
