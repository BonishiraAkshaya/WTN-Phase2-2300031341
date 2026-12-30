package com.agriconnect.payment.kafka;

import com.agriconnect.contracts.events.*;
import com.agriconnect.payment.entity.Payment;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class PaymentEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(PaymentEventPublisher.class);
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public PaymentEventPublisher(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishPaymentCompleted(Payment p, String correlationId) {
        List<Long> farmerIds = parseFarmerIds(p.getAffectedFarmerIds());
        var payload = new PaymentCompletedEvent(
                p.getId(), p.getOrderId(), p.getOrderNumber(), p.getCustomerId(),
                p.getTransactionRef(), p.getAmount(), p.getCurrency(),
                p.getPaymentMethod().name(), farmerIds);
        var event = DomainEvent.create(EventTopics.PAYMENT_COMPLETED, correlationId, payload);
        kafkaTemplate.send(EventTopics.PAYMENT_COMPLETED, String.valueOf(p.getOrderId()), event)
                .whenComplete((res, ex) -> {
                    if (ex != null) {
                        log.error("Failed to publish {} for orderId={}: {}", EventTopics.PAYMENT_COMPLETED, p.getOrderId(), ex.getMessage());
                    } else {
                        log.info("Published {} eventId={} orderId={} txRef={}",
                                EventTopics.PAYMENT_COMPLETED, event.eventId(), p.getOrderId(), p.getTransactionRef());
                    }
                });
    }

    public void publishPaymentFailed(Payment p, String correlationId) {
        var payload = new PaymentFailedEvent(
                p.getId(), p.getOrderId(), p.getOrderNumber(), p.getCustomerId(),
                p.getTransactionRef(), p.getAmount(), p.getCurrency(), p.getFailureReason());
        var event = DomainEvent.create(EventTopics.PAYMENT_FAILED, correlationId, payload);
        kafkaTemplate.send(EventTopics.PAYMENT_FAILED, String.valueOf(p.getOrderId()), event)
                .whenComplete((res, ex) -> {
                    if (ex != null) {
                        log.error("Failed to publish {} for orderId={}: {}", EventTopics.PAYMENT_FAILED, p.getOrderId(), ex.getMessage());
                    } else {
                        log.info("Published {} eventId={} orderId={} reason={}",
                                EventTopics.PAYMENT_FAILED, event.eventId(), p.getOrderId(), p.getFailureReason());
                    }
                });
    }

    private List<Long> parseFarmerIds(String raw) {
        if (raw == null || raw.isBlank()) return List.of();
        return Arrays.stream(raw.split(","))
                .filter(s -> !s.isBlank())
                .map(Long::valueOf)
                .toList();
    }
}
