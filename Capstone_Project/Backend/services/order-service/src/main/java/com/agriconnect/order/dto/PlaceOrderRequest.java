package com.agriconnect.order.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PlaceOrderRequest(
        @NotBlank(message = "Delivery address is required")
        @Size(max = 600)
        String shippingAddress,

        @Size(max = 400)
        String notes
) {}
