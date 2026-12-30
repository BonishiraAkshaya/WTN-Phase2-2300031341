package com.agriconnect.payment.kafka;

import com.agriconnect.contracts.events.EventTopics;
import com.agriconnect.payment.entity.ProcessedEvent;
import com.agriconnect.payment.repository.ProcessedEventRepository;
import com.agriconnect.payment.service.PaymentService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class PaymentEventListener {

    private static final Logger log = LoggerFactory.getLogger(PaymentEventListener.class);

    private final PaymentService paymentService;
    private final ProcessedEventRepository processedEventRepository;
    private final ObjectMapper objectMapper;

    public PaymentEventListener(
            PaymentService paymentService,
            ProcessedEventRepository processedEventRepository,
            ObjectMapper objectMapper
    ) {
        this.paymentService = paymentService;
        this.processedEventRepository = processedEventRepository;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = EventTopics.ORDER_CANCELLED, groupId = "payment-service-group")
    @Transactional
    public void onOrderCancelled(String raw) {
        JsonNode root;
        try {
            root = objectMapper.readTree(raw);
        } catch (JsonProcessingException ex) {
            log.error("Malformed Kafka JSON on {} in payment-service: {}", EventTopics.ORDER_CANCELLED, ex.getMessage());
            return;
        }
        String eventId = root.path("eventId").asText("");
        if (!eventId.isBlank() && processedEventRepository.existsById(eventId)) {
            log.debug("Skipping duplicate Kafka eventId={} on {}", eventId, EventTopics.ORDER_CANCELLED);
            return;
        }
        JsonNode payload = root.path("payload");
        Long orderId = payload.path("orderId").asLong();
        String reason = payload.path("reason").asText("Order cancelled");
        paymentService.refundForCancelledOrder(orderId, reason);
        if (!eventId.isBlank()) {
            processedEventRepository.save(new ProcessedEvent(eventId, EventTopics.ORDER_CANCELLED));
        }
        log.info("Processed sandbox refund check for cancelled orderId={}", orderId);
    }
}
