package com.agriconnect.contracts.events;

/**
 * Emitted by OrderService whenever an order transitions to a new valid status.
 */
public record OrderStatusUpdatedEvent(
        Long orderId,
        String orderNumber,
        Long customerId,
        String fromStatus,
        String toStatus,
        Long changedByUserId,
        String changedByRole,
        String reason
) {
}
