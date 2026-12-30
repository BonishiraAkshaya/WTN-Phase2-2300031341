package com.agriconnect.contracts.error;

import java.time.Instant;
import java.util.Map;

/**
 * Standard JSON error payload returned by all AgriConnect microservices.
 */
public record ApiErrorResponse(
        Instant timestamp,
        int status,
        String error,
        String message,
        String path,
        String correlationId,
        Map<String, String> fieldErrors
) {
    public static ApiErrorResponse of(
            int status,
            String error,
            String message,
            String path,
            String correlationId
    ) {
        return new ApiErrorResponse(Instant.now(), status, error, message, path, correlationId, Map.of());
    }

    public static ApiErrorResponse validationError(
            int status,
            String message,
            String path,
            String correlationId,
            Map<String, String> fieldErrors
    ) {
        return new ApiErrorResponse(
                Instant.now(),
                status,
                "Validation Failed",
                message,
                path,
                correlationId,
                fieldErrors == null ? Map.of() : Map.copyOf(fieldErrors)
        );
    }
}
