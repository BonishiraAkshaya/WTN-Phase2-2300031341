package com.agriconnect.contracts.events;

import java.math.BigDecimal;

/**
 * Emitted by PaymentService when a sandbox payment fails so reserved stock is released.
 */
public record PaymentFailedEvent(
        Long paymentId,
        Long orderId,
        String orderNumber,
        Long customerId,
        String transactionRef,
        BigDecimal amount,
        String currency,
        String failureReason
) {
}
