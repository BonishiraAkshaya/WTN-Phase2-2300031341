package com.agriconnect.product.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record ProductResponse(
        Long id,
        Long farmerId,
        String farmerName,
        Long categoryId,
        String categoryName,
        String name,
        String sku,
        String description,
        String unit,
        BigDecimal unitPrice,
        String currency,
        String originState,
        String originDistrict,
        LocalDate harvestDate,
        String imageUrl,
        boolean organic,
        boolean active,
        Instant createdAt,
        Instant updatedAt
) {
}
