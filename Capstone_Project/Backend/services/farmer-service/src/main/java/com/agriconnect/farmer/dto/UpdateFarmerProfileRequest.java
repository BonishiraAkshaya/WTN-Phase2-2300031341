package com.agriconnect.farmer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateFarmerProfileRequest(
        @NotBlank(message = "Farm name is required")
        @Size(min = 2, max = 150)
        String farmName,

        @NotBlank(message = "Owner name is required")
        @Size(min = 2, max = 120)
        String ownerName,

        @Size(max = 25)
        String phone,

        @NotBlank(message = "District is required")
        @Size(max = 100)
        String district,

        @NotBlank(message = "State is required")
        @Size(max = 80)
        String state,

        @Size(max = 255)
        String address,

        @Size(max = 1000)
        String bio
) {
}
