package com.agriconnect.contracts.events;

import java.math.BigDecimal;
import java.util.List;

/**
 * Emitted by OrderService after inventory is reserved and an order enters PENDING_PAYMENT.
 */
public record OrderCreatedEvent(
        Long orderId,
        String orderNumber,
        Long customerId,
        BigDecimal totalAmount,
        String currency,
        List<OrderItemSummary> items
) {
    public record OrderItemSummary(
            Long productId,
            Long farmerId,
            String productName,
            Integer quantity,
            BigDecimal lineTotal
    ) {
    }
}
