package com.agriconnect.farmer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FarmerVerificationRequest(
        @NotBlank(message = "Status is required (VERIFIED, REJECTED, or SUSPENDED)")
        String status,

        @Size(max = 500)
        String reason
) {
}
