package com.agriconnect.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddressRequest(
        @NotBlank(message = "Label is required")
        @Size(max = 40)
        String label,

        @NotBlank(message = "Recipient name is required")
        @Size(max = 120)
        String recipientName,

        @NotBlank(message = "Phone is required")
        @Size(max = 25)
        String phone,

        @NotBlank(message = "Address line 1 is required")
        @Size(max = 200)
        String line1,

        @Size(max = 200)
        String line2,

        @NotBlank(message = "City is required")
        @Size(max = 80)
        String city,

        @NotBlank(message = "State is required")
        @Size(max = 80)
        String state,

        @NotBlank(message = "Postal code is required")
        @Size(max = 15)
        String postalCode,

        boolean isDefault
) {
}
