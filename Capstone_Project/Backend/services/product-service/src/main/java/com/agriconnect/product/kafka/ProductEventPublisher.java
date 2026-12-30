package com.agriconnect.product.kafka;

import com.agriconnect.contracts.events.DomainEvent;
import com.agriconnect.contracts.events.EventTopics;
import com.agriconnect.contracts.events.ProductCreatedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class ProductEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(ProductEventPublisher.class);
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public ProductEventPublisher(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishProductCreated(
            Long productId,
            Long farmerId,
            String productName,
            Integer initialStock,
            Integer lowStockThreshold,
            String correlationId
    ) {
        var payload = new ProductCreatedEvent(productId, farmerId, productName, initialStock, lowStockThreshold);
        var event = DomainEvent.create(EventTopics.PRODUCT_CREATED, correlationId, payload);
        kafkaTemplate.send(EventTopics.PRODUCT_CREATED, String.valueOf(productId), event)
                .whenComplete((res, ex) -> {
                    if (ex != null) {
                        log.error("Failed to publish {} for productId={}: {}", EventTopics.PRODUCT_CREATED, productId, ex.getMessage());
                    } else {
                        log.info("Published {} eventId={} productId={} initialStock={}",
                                EventTopics.PRODUCT_CREATED, event.eventId(), productId, initialStock);
                    }
                });
    }
}
