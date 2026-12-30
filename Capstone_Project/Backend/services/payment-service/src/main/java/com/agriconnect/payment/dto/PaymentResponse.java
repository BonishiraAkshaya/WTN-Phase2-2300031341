package com.agriconnect.payment.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record PaymentResponse(
        Long id,
        Long orderId,
        String orderNumber,
        Long customerId,
        String transactionRef,
        BigDecimal amount,
        String currency,
        String paymentMethod,
        String status,
        String failureReason,
        String providerMode,
        Instant createdAt,
        Instant updatedAt
) {}
