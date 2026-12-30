package com.agriconnect.auth.dto;

import jakarta.validation.constraints.NotNull;

public record UpdateUserStatusRequest(
        @NotNull(message = "enabled flag is required")
        Boolean enabled
) {
}
