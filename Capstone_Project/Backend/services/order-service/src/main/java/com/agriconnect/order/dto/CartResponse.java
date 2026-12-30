package com.agriconnect.order.dto;

import java.math.BigDecimal;
import java.util.List;

public record CartResponse(
        Long cartId,
        Long customerId,
        List<CartLineResponse> items,
        BigDecimal subtotalAmount,
        BigDecimal deliveryFee,
        BigDecimal totalAmount,
        int totalUnits
) {
    public record CartLineResponse(
            Long productId,
            Long farmerId,
            String productName,
            String unit,
            BigDecimal unitPrice,
            Integer quantity,
            BigDecimal lineTotal,
            Integer availableStock,
            boolean inStock,
            String imageUrl
    ) {}
}
