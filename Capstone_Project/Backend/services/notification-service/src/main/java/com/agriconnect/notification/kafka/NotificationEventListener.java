package com.agriconnect.notification.kafka;

import com.agriconnect.contracts.events.EventTopics;
import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.notification.service.FarmerUserLookupClient;
import com.agriconnect.notification.service.NotificationService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class NotificationEventListener {

    private static final Logger log = LoggerFactory.getLogger(NotificationEventListener.class);

    private final NotificationService notificationService;
    private final FarmerUserLookupClient farmerLookup;
    private final ObjectMapper objectMapper;

    public NotificationEventListener(
            NotificationService notificationService,
            FarmerUserLookupClient farmerLookup,
            ObjectMapper objectMapper
    ) {
        this.notificationService = notificationService;
        this.farmerLookup = farmerLookup;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = EventTopics.USER_REGISTERED, groupId = "notification-service-group")
    public void onUserRegistered(String raw) {
        parseAndRun(raw, (eventId, p) -> {
            Long userId = p.path("userId").asLong();
            String role = p.path("role").asText("CUSTOMER");
            String name = p.path("fullName").asText("User");
            notificationService.createIdempotent(
                    eventId + ":welcome", userId, role, "WELCOME",
                    "Welcome to AgriConnect AI",
                    "Hello " + name + ", your " + role.toLowerCase() + " account is ready.",
                    "USER", String.valueOf(userId));
        });
    }

    @KafkaListener(topics = EventTopics.ORDER_CREATED, groupId = "notification-service-group")
    public void onOrderCreated(String raw) {
        parseAndRun(raw, (eventId, p) -> {
            Long customerId = p.path("customerId").asLong();
            String orderNumber = p.path("orderNumber").asText();
            String orderId = String.valueOf(p.path("orderId").asLong());
            String total = formatInr(p.path("totalAmount").asText("0.00"));
            notificationService.createIdempotent(
                    eventId + ":cust", customerId, RoleConstants.CUSTOMER, "ORDER_CREATED",
                    "Order " + orderNumber + " Placed",
                    "Your order for ₹" + total + " has been placed and is awaiting sandbox payment.",
                    "ORDER", orderId);
        });
    }

    @KafkaListener(topics = EventTopics.PAYMENT_COMPLETED, groupId = "notification-service-group")
    public void onPaymentCompleted(String raw) {
        parseAndRun(raw, (eventId, p) -> {
            Long customerId = p.path("customerId").asLong();
            String orderNumber = p.path("orderNumber").asText();
            String orderId = String.valueOf(p.path("orderId").asLong());
            String txRef = p.path("transactionRef").asText();
            String amount = formatInr(p.path("amount").asText("0.00"));
            notificationService.createIdempotent(
                    eventId + ":cust", customerId, RoleConstants.CUSTOMER, "PAYMENT_COMPLETED",
                    "Payment Successful (" + orderNumber + ")",
                    "Sandbox payment " + txRef + " for ₹" + amount + " succeeded. Order confirmed.",
                    "ORDER", orderId);

            JsonNode farmers = p.path("affectedFarmerIds");
            if (farmers.isArray()) {
                for (JsonNode fNode : farmers) {
                    Long farmerId = fNode.asLong();
                    farmerLookup.resolveUserIdForFarmer(farmerId).ifPresent(farmerUserId ->
                            notificationService.createIdempotent(
                                    eventId + ":farm:" + farmerId, farmerUserId, RoleConstants.FARMER, "NEW_CONFIRMED_ORDER",
                                    "New Confirmed Order " + orderNumber,
                                    "A customer completed payment for order " + orderNumber + ". Ready for processing.",
                                    "ORDER", orderId));
                }
            }
        });
    }

    @KafkaListener(topics = EventTopics.PAYMENT_FAILED, groupId = "notification-service-group")
    public void onPaymentFailed(String raw) {
        parseAndRun(raw, (eventId, p) -> {
            Long customerId = p.path("customerId").asLong();
            String orderNumber = p.path("orderNumber").asText();
            String orderId = String.valueOf(p.path("orderId").asLong());
            String reason = p.path("failureReason").asText("Payment failed");
            notificationService.createIdempotent(
                    eventId + ":cust", customerId, RoleConstants.CUSTOMER, "PAYMENT_FAILED",
                    "Payment Failed (" + orderNumber + ")",
                    reason + ". Reserved stock was released.",
                    "ORDER", orderId);
        });
    }

    @KafkaListener(topics = EventTopics.ORDER_STATUS_UPDATED, groupId = "notification-service-group")
    public void onOrderStatusUpdated(String raw) {
        parseAndRun(raw, (eventId, p) -> {
            Long customerId = p.path("customerId").asLong();
            String orderNumber = p.path("orderNumber").asText();
            String orderId = String.valueOf(p.path("orderId").asLong());
            String toStatus = p.path("toStatus").asText();
            notificationService.createIdempotent(
                    eventId + ":status", customerId, RoleConstants.CUSTOMER, "ORDER_STATUS",
                    "Order " + orderNumber + " — " + toStatus,
                    "Your order status updated to " + toStatus + ".",
                    "ORDER", orderId);
        });
    }

    @KafkaListener(topics = EventTopics.ORDER_CANCELLED, groupId = "notification-service-group")
    public void onOrderCancelled(String raw) {
        parseAndRun(raw, (eventId, p) -> {
            Long customerId = p.path("customerId").asLong();
            String orderNumber = p.path("orderNumber").asText();
            String orderId = String.valueOf(p.path("orderId").asLong());
            notificationService.createIdempotent(
                    eventId + ":cust", customerId, RoleConstants.CUSTOMER, "ORDER_CANCELLED",
                    "Order " + orderNumber + " Cancelled",
                    "Order " + orderNumber + " was cancelled and reserved stock has been restored.",
                    "ORDER", orderId);

            JsonNode farmers = p.path("affectedFarmerIds");
            if (farmers.isArray()) {
                for (JsonNode fNode : farmers) {
                    Long farmerId = fNode.asLong();
                    farmerLookup.resolveUserIdForFarmer(farmerId).ifPresent(farmerUserId ->
                            notificationService.createIdempotent(
                                    eventId + ":farm:" + farmerId, farmerUserId, RoleConstants.FARMER, "ORDER_CANCELLED",
                                    "Order " + orderNumber + " Cancelled",
                                    "Order " + orderNumber + " was cancelled; inventory has been restored.",
                                    "ORDER", orderId));
                }
            }
        });
    }

    @KafkaListener(topics = EventTopics.INVENTORY_LOW_STOCK, groupId = "notification-service-group")
    public void onLowStock(String raw) {
        parseAndRun(raw, (eventId, p) -> {
            Long farmerId = p.path("farmerId").asLong();
            Long productId = p.path("productId").asLong();
            String productName = p.path("productName").asText("Product");
            int qty = p.path("availableQty").asInt();
            farmerLookup.resolveUserIdForFarmer(farmerId).ifPresent(farmerUserId ->
                    notificationService.createIdempotent(
                            eventId + ":lowstock", farmerUserId, RoleConstants.FARMER, "LOW_STOCK",
                            "Low Stock Alert: " + productName,
                            productName + " has only " + qty + " units remaining.",
                            "PRODUCT", String.valueOf(productId)));
        });
    }

    private void parseAndRun(String raw, java.util.function.BiConsumer<String, JsonNode> handler) {
        JsonNode root;
        try {
            root = objectMapper.readTree(raw);
        } catch (JsonProcessingException ex) {
            log.error("Malformed notification Kafka JSON: {}", ex.getMessage());
            return;
        }
        String eventId = root.path("eventId").asText("");
        if (eventId.isBlank()) return;
        handler.accept(eventId, root.path("payload"));
    }

    private String formatInr(String raw) {
        try {
            return new java.math.BigDecimal(raw).setScale(2, java.math.RoundingMode.HALF_UP).toPlainString();
        } catch (Exception ex) {
            return raw;
        }
    }
}
