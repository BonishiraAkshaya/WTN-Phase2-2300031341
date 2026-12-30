package com.agriconnect.order.kafka;

import com.agriconnect.contracts.events.*;
import com.agriconnect.order.entity.Order;
import com.agriconnect.order.entity.OrderItem;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class OrderEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(OrderEventPublisher.class);
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public OrderEventPublisher(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishOrderCreated(Order order, String correlationId) {
        List<OrderCreatedEvent.OrderItemSummary> summaries = order.getItems().stream()
                .map(i -> new OrderCreatedEvent.OrderItemSummary(
                        i.getProductId(), i.getFarmerId(), i.getProductNameSnapshot(), i.getQuantity(), i.getLineTotal()))
                .toList();
        var payload = new OrderCreatedEvent(
                order.getId(), order.getOrderNumber(), order.getCustomerId(),
                order.getTotalAmount(), order.getCurrency(), summaries);
        send(EventTopics.ORDER_CREATED, String.valueOf(order.getId()),
                DomainEvent.create(EventTopics.ORDER_CREATED, correlationId, payload));
    }

    public void publishStatusUpdated(Order order, String fromStatus, String toStatus, Long userId, String role, String reason) {
        var payload = new OrderStatusUpdatedEvent(
                order.getId(), order.getOrderNumber(), order.getCustomerId(),
                fromStatus, toStatus, userId, role, reason);
        send(EventTopics.ORDER_STATUS_UPDATED, String.valueOf(order.getId()),
                DomainEvent.create(EventTopics.ORDER_STATUS_UPDATED, null, payload));
    }

    public void publishOrderCancelled(Order order, String reason) {
        List<Long> farmerIds = order.getItems().stream().map(OrderItem::getFarmerId).distinct().toList();
        var payload = new OrderCancelledEvent(order.getId(), order.getOrderNumber(), order.getCustomerId(), reason, farmerIds);
        send(EventTopics.ORDER_CANCELLED, String.valueOf(order.getId()),
                DomainEvent.create(EventTopics.ORDER_CANCELLED, null, payload));
    }

    private void send(String topic, String key, DomainEvent<?> event) {
        kafkaTemplate.send(topic, key, event).whenComplete((res, ex) -> {
            if (ex != null) {
                log.error("Failed to publish {} key={}: {}", topic, key, ex.getMessage());
            } else {
                log.info("Published {} eventId={} key={}", topic, event.eventId(), key);
            }
        });
    }
}
