package com.agriconnect.contracts;

import com.agriconnect.contracts.error.ApiErrorResponse;
import com.agriconnect.contracts.events.DomainEvent;
import com.agriconnect.contracts.events.EventTopics;
import com.agriconnect.contracts.events.UserRegisteredEvent;
import com.agriconnect.contracts.security.RoleConstants;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class DomainEventTest {

    @Test
    void createDomainEventGeneratesIdsAndTimestamp() {
        UserRegisteredEvent payload = new UserRegisteredEvent(1L, "farmer@example.com", RoleConstants.FARMER, "Asha Farms");
        DomainEvent<UserRegisteredEvent> event = DomainEvent.create(EventTopics.USER_REGISTERED, null, payload);

        assertNotNull(event.eventId());
        assertFalse(event.eventId().isBlank());
        assertNotNull(event.correlationId());
        assertFalse(event.correlationId().isBlank());
        assertNotNull(event.timestamp());
        assertEquals(1, event.version());
        assertEquals(EventTopics.USER_REGISTERED, event.eventType());
        assertEquals(payload, event.payload());
    }

    @Test
    void apiErrorResponseValidationErrorCopiesFieldErrors() {
        ApiErrorResponse response = ApiErrorResponse.validationError(
                400,
                "Invalid input",
                "/api/products",
                "corr-123",
                Map.of("unitPrice", "Must be positive")
        );

        assertEquals(400, response.status());
        assertEquals("Validation Failed", response.error());
        assertEquals("corr-123", response.correlationId());
        assertEquals("Must be positive", response.fieldErrors().get("unitPrice"));
    }
}
