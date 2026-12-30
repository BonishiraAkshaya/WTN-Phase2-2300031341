package com.agriconnect.payment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record InitiatePaymentRequest(
        @NotNull(message = "orderId is required") Long orderId,
        @NotBlank(message = "paymentMethod is required") String paymentMethod
) {}
