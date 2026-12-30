package com.agriconnect.order.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateOrderStatusRequest(
        @NotBlank(message = "status is required") String status,
        @Size(max = 300) String reason
) {}
