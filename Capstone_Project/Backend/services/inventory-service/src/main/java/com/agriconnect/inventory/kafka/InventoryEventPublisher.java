package com.agriconnect.inventory.kafka;

import com.agriconnect.contracts.events.DomainEvent;
import com.agriconnect.contracts.events.EventTopics;
import com.agriconnect.contracts.events.InventoryLowStockEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class InventoryEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(InventoryEventPublisher.class);
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public InventoryEventPublisher(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishLowStock(Long productId, Long farmerId, String productName, int availableQty, int threshold) {
        var payload = new InventoryLowStockEvent(productId, farmerId, productName, availableQty, threshold);
        var event = DomainEvent.create(EventTopics.INVENTORY_LOW_STOCK, null, payload);
        kafkaTemplate.send(EventTopics.INVENTORY_LOW_STOCK, String.valueOf(productId), event)
                .whenComplete((res, ex) -> {
                    if (ex != null) {
                        log.error("Failed to publish {} for productId={}: {}", EventTopics.INVENTORY_LOW_STOCK, productId, ex.getMessage());
                    } else {
                        log.info("Published {} eventId={} productId={} availableQty={}",
                                EventTopics.INVENTORY_LOW_STOCK, event.eventId(), productId, availableQty);
                    }
                });
    }
}
