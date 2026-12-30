package com.agriconnect.product.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ProductRequest(
        @NotNull(message = "Category is required")
        Long categoryId,

        @NotBlank(message = "Product name is required")
        @Size(min = 2, max = 160)
        String name,

        @NotBlank(message = "Description is required")
        @Size(min = 10, max = 1200)
        String description,

        @NotBlank(message = "Unit is required (KG, QUINTAL, GRAM, LITRE, DOZEN, CRATE)")
        String unit,

        @NotNull(message = "Unit price is required")
        @DecimalMin(value = "0.01", message = "Unit price must be greater than zero")
        @Digits(integer = 10, fraction = 2)
        BigDecimal unitPrice,

        @NotBlank(message = "Origin state is required")
        @Size(max = 80)
        String originState,

        @Size(max = 100)
        String originDistrict,

        LocalDate harvestDate,

        @Size(max = 400)
        String imageUrl,

        boolean organic,

        @Min(value = 0, message = "Initial stock cannot be negative")
        Integer initialStock,

        @Min(value = 1, message = "Low-stock threshold must be at least 1")
        Integer lowStockThreshold
) {
}
