package com.agriconnect.contracts.events;

/**
 * Emitted by ProductService when a farmer creates a new product listing.
 */
public record ProductCreatedEvent(
        Long productId,
        Long farmerId,
        String productName,
        Integer initialStock,
        Integer lowStockThreshold
) {
}
