package com.agriconnect.contracts.events;

import java.math.BigDecimal;
import java.util.List;

/**
 * Emitted by PaymentService when a sandbox payment succeeds.
 */
public record PaymentCompletedEvent(
        Long paymentId,
        Long orderId,
        String orderNumber,
        Long customerId,
        String transactionRef,
        BigDecimal amount,
        String currency,
        String paymentMethod,
        List<Long> affectedFarmerIds
) {
}
