package com.agriconnect.contracts.events;

import java.util.List;

/**
 * Emitted by OrderService when an order is cancelled so reserved stock can be released.
 */
public record OrderCancelledEvent(
        Long orderId,
        String orderNumber,
        Long customerId,
        String reason,
        List<Long> affectedFarmerIds
) {
}
