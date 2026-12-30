package com.agriconnect.payment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ConfirmPaymentRequest(
        @NotBlank(message = "outcome is required (SUCCESS or FAILED)") String outcome,
        @Size(max = 300) String failureReason
) {}
