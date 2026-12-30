package com.agriconnect.inventory.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "stock_reservations",
        uniqueConstraints = @UniqueConstraint(name = "uk_res_order_product", columnNames = {"order_id", "product_id"}),
        indexes = {
                @Index(name = "idx_res_order_id", columnList = "order_id"),
                @Index(name = "idx_res_product_id", columnList = "product_id")
        })
public class StockReservation {

    public enum Status {
        RESERVED,
        COMMITTED,
        RELEASED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_id", nullable = false)
    private Long orderId;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(nullable = false)
    private Integer quantity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status = Status.RESERVED;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
}
