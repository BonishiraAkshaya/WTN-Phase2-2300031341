package com.agriconnect.order.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderNumber,
        Long customerId,
        String status,
        BigDecimal subtotalAmount,
        BigDecimal deliveryFee,
        BigDecimal totalAmount,
        String currency,
        String shippingAddressSnapshot,
        String notes,
        List<OrderItemDto> items,
        List<StatusHistoryDto> statusHistory,
        Instant createdAt,
        Instant updatedAt
) {
    public record OrderItemDto(
            Long id,
            Long productId,
            Long farmerId,
            String productName,
            String unit,
            BigDecimal unitPrice,
            Integer quantity,
            BigDecimal lineTotal,
            String fulfillmentStatus
    ) {}

    public record StatusHistoryDto(
            String fromStatus,
            String toStatus,
            Long changedByUserId,
            String changedByRole,
            String reason,
            Instant createdAt
    ) {}
}
