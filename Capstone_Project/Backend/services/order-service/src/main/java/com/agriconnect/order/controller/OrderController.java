package com.agriconnect.order.controller;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.order.dto.*;
import com.agriconnect.order.exception.ApiException;
import com.agriconnect.order.service.OrderService;
import io.jsonwebtoken.Claims;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@Tag(name = "Orders", description = "Order placement, tracking, farmer fulfillment, and sales reports")
public class OrderController {

    private final OrderService service;
    private final String internalToken;

    public OrderController(OrderService service, @Value("${security.internal.token}") String internalToken) {
        this.service = service;
        this.internalToken = internalToken;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Customer: place an idempotent order from cart and reserve stock")
    public ResponseEntity<OrderResponse> placeOrder(
            Authentication auth,
            @Valid @RequestBody PlaceOrderRequest request,
            @RequestHeader(value = RoleConstants.HEADER_IDEMPOTENCY_KEY, required = false) String idempotencyKey,
            @RequestHeader(value = RoleConstants.HEADER_CORRELATION_ID, required = false) String correlationId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.placeOrder((Long) auth.getPrincipal(), request, idempotencyKey, correlationId));
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Customer: list my orders")
    public ResponseEntity<List<OrderResponse>> listMine(Authentication auth) {
        return ResponseEntity.ok(service.listMine((Long) auth.getPrincipal()));
    }

    @GetMapping("/farmer")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Farmer: list orders containing my products")
    public ResponseEntity<List<OrderResponse>> listFarmerOrders(Authentication auth) {
        return ResponseEntity.ok(service.listForFarmer((Long) auth.getPrincipal()));
    }

    @PatchMapping("/farmer/{orderId}/status")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Farmer: transition order status (PROCESSING, PACKED, SHIPPED, DELIVERED, CANCELLED)")
    public ResponseEntity<OrderResponse> updateFarmerStatus(
            @PathVariable Long orderId,
            Authentication auth,
            @Valid @RequestBody UpdateOrderStatusRequest request
    ) {
        return ResponseEntity.ok(service.updateFarmerOrderStatus(
                orderId, (Long) auth.getPrincipal(), request.status(), request.reason()));
    }

    @GetMapping("/farmer/reports/sales")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Farmer: sales dashboard metrics computed from real orders")
    public ResponseEntity<FarmerSalesReportResponse> farmerSalesReport(Authentication auth) {
        return ResponseEntity.ok(service.getFarmerSalesReport((Long) auth.getPrincipal()));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: list all platform orders")
    public ResponseEntity<List<OrderResponse>> listAllAdmin() {
        return ResponseEntity.ok(service.listAllAdmin());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get order details & tracking history (ownership enforced)")
    public ResponseEntity<OrderResponse> getOrder(@PathVariable Long id, Authentication auth) {
        Claims claims = (Claims) auth.getDetails();
        String role = claims.get("role", String.class);
        return ResponseEntity.ok(service.getOrderForActor(id, (Long) auth.getPrincipal(), role));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Customer: cancel eligible order and restore stock")
    public ResponseEntity<OrderResponse> cancelOrder(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(service.cancelOrder(id, (Long) auth.getPrincipal(), reason));
    }

    @GetMapping("/internal/{id}")
    @Operation(hidden = true)
    public ResponseEntity<OrderResponse> internalGet(
            @PathVariable Long id,
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        if (internalToken == null || internalToken.isBlank() || token == null || !MessageDigest.isEqual(
                token.getBytes(StandardCharsets.UTF_8),
                internalToken.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid internal service token.");
        }
        return ResponseEntity.ok(service.getInternalOrder(id));
    }

    @GetMapping("/internal/completed-stats")
    @Operation(hidden = true)
    public ResponseEntity<Map<String, Object>> internalCompletedStats(
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        if (internalToken == null || internalToken.isBlank() || token == null || !MessageDigest.isEqual(
                token.getBytes(StandardCharsets.UTF_8),
                internalToken.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid internal service token.");
        }
        return ResponseEntity.ok(service.getCompletedOrderStats());
    }
}
