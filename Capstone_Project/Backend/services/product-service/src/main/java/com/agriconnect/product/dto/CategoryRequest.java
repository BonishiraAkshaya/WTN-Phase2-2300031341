package com.agriconnect.product.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank(message = "Category name is required")
        @Size(min = 2, max = 80)
        String name,

        @Size(max = 300)
        String description,

        @Size(max = 300)
        String imageUrl,

        Boolean active
) {
}
