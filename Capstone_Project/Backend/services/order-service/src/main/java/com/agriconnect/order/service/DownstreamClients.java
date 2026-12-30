package com.agriconnect.order.service;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.order.exception.ApiException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.util.List;
import java.util.function.Function;
import java.util.function.Supplier;

@Component
public class DownstreamClients {

    public record ProductSnapshot(
            Long id, Long farmerId, String farmerName, String name,
            String unit, BigDecimal unitPrice, String imageUrl, boolean active
    ) {}

    public record InventorySnapshot(Long productId, Integer availableQty, boolean inStock) {}

    public record FarmerIdentity(Long id, Long userId, String farmName) {}

    public record ReserveLine(Long productId, Integer quantity) {}
    public record ReserveRequest(Long orderId, List<ReserveLine> items) {}

    private final RestClient productClient;
    private final RestClient inventoryClient;
    private final RestClient farmerClient;
    private final String internalToken;
    private CircuitBreakerFactory<?, ?> circuitBreakerFactory;

    public DownstreamClients(
            RestClient.Builder builder,
            @Value("${services.product-url:http://product-service}") String productUrl,
            @Value("${services.inventory-url:http://inventory-service}") String inventoryUrl,
            @Value("${services.farmer-url:http://farmer-service}") String farmerUrl,
            @Value("${security.internal.token}") String internalToken
    ) {
        this.productClient = builder.baseUrl(productUrl).build();
        this.inventoryClient = builder.baseUrl(inventoryUrl).build();
        this.farmerClient = builder.baseUrl(farmerUrl).build();
        this.internalToken = internalToken;
    }

    @Autowired(required = false)
    public void setCircuitBreakerFactory(CircuitBreakerFactory<?, ?> circuitBreakerFactory) {
        this.circuitBreakerFactory = circuitBreakerFactory;
    }

    private <T> T executeWithBreaker(String name, Supplier<T> action, Function<Throwable, T> fallback) {
        if (circuitBreakerFactory == null) {
            try {
                return action.get();
            } catch (Throwable ex) {
                return fallback.apply(ex);
            }
        }
        return circuitBreakerFactory.create(name).run(action, fallback);
    }

    public ProductSnapshot getProduct(Long productId) {
        return executeWithBreaker("productService", () -> {
            try {
                ProductSnapshot p = productClient.get()
                        .uri("/api/products/internal/{id}", productId)
                        .header(RoleConstants.HEADER_INTERNAL_TOKEN, internalToken)
                        .retrieve()
                        .body(ProductSnapshot.class);
                if (p == null) throw new ApiException(HttpStatus.NOT_FOUND, "Product not found.");
                return p;
            } catch (HttpClientErrorException.NotFound ex) {
                throw new ApiException(HttpStatus.NOT_FOUND, "Product #" + productId + " not found.");
            }
        }, ex -> {
            if (ex instanceof ApiException apiEx) throw apiEx;
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "ProductService is unavailable.");
        });
    }

    public List<InventorySnapshot> getBatchAvailability(List<Long> productIds) {
        if (productIds.isEmpty()) return List.of();
        return executeWithBreaker("inventoryService", () -> {
            String joined = String.join(",", productIds.stream().map(String::valueOf).toList());
            List<InventorySnapshot> res = inventoryClient.get()
                    .uri("/api/inventory/availability?productIds=" + joined)
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<InventorySnapshot>>() {});
            return res != null ? res : List.of();
        }, ex -> List.of());
    }

    public void reserveStock(Long orderId, List<ReserveLine> items) {
        try {
            inventoryClient.post()
                    .uri("/api/inventory/internal/reserve")
                    .header(RoleConstants.HEADER_INTERNAL_TOKEN, internalToken)
                    .body(new ReserveRequest(orderId, items))
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException.Conflict ex) {
            throw new ApiException(HttpStatus.CONFLICT, "Insufficient stock for one or more items in your cart.");
        } catch (HttpClientErrorException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unable to reserve stock: " + ex.getStatusCode());
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "InventoryService is unavailable.");
        }
    }

    public void releaseStock(Long orderId) {
        try {
            inventoryClient.post()
                    .uri("/api/inventory/internal/release/{orderId}", orderId)
                    .header(RoleConstants.HEADER_INTERNAL_TOKEN, internalToken)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            // Kafka ORDER_CANCELLED also triggers idempotent release
        }
    }

    public void releaseStockForProducts(Long orderId, List<Long> productIds) {
        if (productIds == null || productIds.isEmpty()) return;
        try {
            inventoryClient.post()
                    .uri("/api/inventory/internal/release/{orderId}/products", orderId)
                    .header(RoleConstants.HEADER_INTERNAL_TOKEN, internalToken)
                    .body(productIds)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            // Best-effort partial release; logged by inventory-service if unreachable
        }
    }

    public FarmerIdentity getFarmerByUserId(Long userId) {
        try {
            FarmerIdentity f = farmerClient.get()
                    .uri("/api/farmers/internal/by-user/{userId}", userId)
                    .header(RoleConstants.HEADER_INTERNAL_TOKEN, internalToken)
                    .retrieve()
                    .body(FarmerIdentity.class);
            if (f == null) throw new ApiException(HttpStatus.BAD_REQUEST, "Farmer profile not found.");
            return f;
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Farmer profile not found.");
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "FarmerService is unavailable.");
        }
    }
}
