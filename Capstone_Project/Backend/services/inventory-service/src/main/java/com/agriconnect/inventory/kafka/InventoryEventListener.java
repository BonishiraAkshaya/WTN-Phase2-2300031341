package com.agriconnect.inventory.kafka;

import com.agriconnect.contracts.events.EventTopics;
import com.agriconnect.inventory.entity.ProcessedEvent;
import com.agriconnect.inventory.repository.ProcessedEventRepository;
import com.agriconnect.inventory.service.InventoryService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class InventoryEventListener {

    private static final Logger log = LoggerFactory.getLogger(InventoryEventListener.class);

    private final InventoryService inventoryService;
    private final ProcessedEventRepository processedEventRepository;
    private final ObjectMapper objectMapper;

    public InventoryEventListener(
            InventoryService inventoryService,
            ProcessedEventRepository processedEventRepository,
            ObjectMapper objectMapper
    ) {
        this.inventoryService = inventoryService;
        this.processedEventRepository = processedEventRepository;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = EventTopics.PRODUCT_CREATED, groupId = "inventory-service-group")
    @Transactional
    public void onProductCreated(String message) {
        handleIdempotently(EventTopics.PRODUCT_CREATED, message, payload -> {
            Long productId = payload.path("productId").asLong();
            Long farmerId = payload.path("farmerId").asLong();
            String productName = payload.path("productName").asText("Product");
            int initialStock = payload.path("initialStock").asInt(0);
            int threshold = payload.path("lowStockThreshold").asInt(10);
            inventoryService.initializeFromProductCreated(productId, farmerId, productName, initialStock, threshold);
            log.info("Initialized inventory via {} for productId={} qty={}", EventTopics.PRODUCT_CREATED, productId, initialStock);
        });
    }

    @KafkaListener(topics = EventTopics.PAYMENT_COMPLETED, groupId = "inventory-service-group")
    @Transactional
    public void onPaymentCompleted(String message) {
        handleIdempotently(EventTopics.PAYMENT_COMPLETED, message, payload -> {
            Long orderId = payload.path("orderId").asLong();
            inventoryService.commitOrderReservations(orderId);
            log.info("Committed reserved stock for orderId={}", orderId);
        });
    }

    @KafkaListener(topics = EventTopics.PAYMENT_FAILED, groupId = "inventory-service-group")
    @Transactional
    public void onPaymentFailed(String message) {
        handleIdempotently(EventTopics.PAYMENT_FAILED, message, payload -> {
            Long orderId = payload.path("orderId").asLong();
            inventoryService.releaseOrderReservations(orderId, "Payment failed");
            log.info("Released reserved stock for failed payment orderId={}", orderId);
        });
    }

    @KafkaListener(topics = EventTopics.ORDER_CANCELLED, groupId = "inventory-service-group")
    @Transactional
    public void onOrderCancelled(String message) {
        handleIdempotently(EventTopics.ORDER_CANCELLED, message, payload -> {
            Long orderId = payload.path("orderId").asLong();
            inventoryService.releaseOrderReservations(orderId, "Order cancelled");
            log.info("Released reserved stock for cancelled orderId={}", orderId);
        });
    }

    private void handleIdempotently(String topic, String raw, java.util.function.Consumer<JsonNode> handler) {
        JsonNode root;
        try {
            root = objectMapper.readTree(raw);
        } catch (JsonProcessingException ex) {
            log.error("Malformed Kafka JSON on {}: {}", topic, ex.getMessage());
            return;
        }
        String eventId = root.path("eventId").asText("");
        if (!eventId.isBlank() && processedEventRepository.existsById(eventId)) {
            log.debug("Skipping duplicate Kafka eventId={} on topic={}", eventId, topic);
            return;
        }
        handler.accept(root.path("payload"));
        if (!eventId.isBlank()) {
            processedEventRepository.save(new ProcessedEvent(eventId, topic));
        }
    }
}
