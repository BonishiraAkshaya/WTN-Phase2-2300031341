package com.agriconnect.contracts.events;

/**
 * Canonical Apache Kafka topic names for AgriConnect AI.
 */
public final class EventTopics {

    public static final String USER_REGISTERED = "agri.user.registered";
    public static final String PRODUCT_CREATED = "agri.product.created";
    public static final String ORDER_CREATED = "agri.order.created";
    public static final String ORDER_STATUS_UPDATED = "agri.order.status-updated";
    public static final String ORDER_CANCELLED = "agri.order.cancelled";
    public static final String INVENTORY_LOW_STOCK = "agri.inventory.low-stock";
    public static final String PAYMENT_COMPLETED = "agri.payment.completed";
    public static final String PAYMENT_FAILED = "agri.payment.failed";

    private EventTopics() {
    }
}
