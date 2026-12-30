package com.agriconnect.order.kafka;

import com.agriconnect.contracts.events.EventTopics;
import com.agriconnect.order.entity.ProcessedEvent;
import com.agriconnect.order.repository.ProcessedEventRepository;
import com.agriconnect.order.service.OrderService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class OrderEventListener {

    private static final Logger log = LoggerFactory.getLogger(OrderEventListener.class);
    private final OrderService orderService;
    private final ProcessedEventRepository processedEventRepository;
    private final ObjectMapper objectMapper;

    public OrderEventListener(
            OrderService orderService,
            ProcessedEventRepository processedEventRepository,
            ObjectMapper objectMapper
    ) {
        this.orderService = orderService;
        this.processedEventRepository = processedEventRepository;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = EventTopics.PAYMENT_COMPLETED, groupId = "order-service-group")
    @Transactional
    public void onPaymentCompleted(String raw) {
        handleIdempotently(EventTopics.PAYMENT_COMPLETED, raw, payload -> {
            Long orderId = payload.path("orderId").asLong();
            orderService.handlePaymentCompleted(orderId);
            log.info("Transitioned orderId={} to CONFIRMED via {}", orderId, EventTopics.PAYMENT_COMPLETED);
        });
    }

    @KafkaListener(topics = EventTopics.PAYMENT_FAILED, groupId = "order-service-group")
    @Transactional
    public void onPaymentFailed(String raw) {
        handleIdempotently(EventTopics.PAYMENT_FAILED, raw, payload -> {
            Long orderId = payload.path("orderId").asLong();
            String reason = payload.path("failureReason").asText("Payment failed");
            orderService.handlePaymentFailed(orderId, reason);
            log.info("Transitioned orderId={} to PAYMENT_FAILED via {}", orderId, EventTopics.PAYMENT_FAILED);
        });
    }

    private void handleIdempotently(String topic, String raw, java.util.function.Consumer<JsonNode> handler) {
        JsonNode root;
        try {
            root = objectMapper.readTree(raw);
        } catch (JsonProcessingException ex) {
            log.error("Malformed Kafka JSON on {} in order-service: {}", topic, ex.getMessage());
            return;
        }
        String eventId = root.path("eventId").asText("");
        if (!eventId.isBlank() && processedEventRepository.existsById(eventId)) {
            log.debug("Skipping duplicate Kafka eventId={} on {}", eventId, topic);
            return;
        }
        handler.accept(root.path("payload"));
        if (!eventId.isBlank()) {
            processedEventRepository.save(new ProcessedEvent(eventId, topic));
        }
    }
}
