package com.agriconnect.auth.kafka;

import com.agriconnect.contracts.events.DomainEvent;
import com.agriconnect.contracts.events.EventTopics;
import com.agriconnect.contracts.events.UserRegisteredEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class AuthEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(AuthEventPublisher.class);
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public AuthEventPublisher(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishUserRegistered(Long userId, String email, String role, String fullName, String correlationId) {
        var payload = new UserRegisteredEvent(userId, email, role, fullName);
        var event = DomainEvent.create(EventTopics.USER_REGISTERED, correlationId, payload);
        kafkaTemplate.send(EventTopics.USER_REGISTERED, String.valueOf(userId), event)
                .whenComplete((result, ex) -> {
                    if (ex != null) {
                        log.error("Failed to publish {} for userId={}: {}", EventTopics.USER_REGISTERED, userId, ex.getMessage());
                    } else {
                        log.info("Published {} eventId={} for userId={} role={}",
                                EventTopics.USER_REGISTERED, event.eventId(), userId, role);
                    }
                });
    }
}
