package com.agriconnect.contracts.events;

import java.time.Instant;
import java.util.UUID;

/**
 * Envelope wrapping every Kafka event for tracing and consumer idempotency.
 */
public record DomainEvent<T>(
        String eventId,
        String eventType,
        int version,
        Instant timestamp,
        String correlationId,
        T payload
) {
    public static <T> DomainEvent<T> create(String eventType, String correlationId, T payload) {
        return new DomainEvent<>(
                UUID.randomUUID().toString(),
                eventType,
                1,
                Instant.now(),
                correlationId == null || correlationId.isBlank() ? UUID.randomUUID().toString() : correlationId,
                payload
        );
    }
}
