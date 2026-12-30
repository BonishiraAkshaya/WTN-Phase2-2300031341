package com.agriconnect.inventory.controller;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.inventory.dto.*;
import com.agriconnect.inventory.exception.ApiException;
import com.agriconnect.inventory.service.InventoryService;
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
@RequestMapping("/api/inventory")
@Tag(name = "Inventory", description = "Stock availability, farmer stock management, and order reservations")
public class InventoryController {

    private final InventoryService service;
    private final String internalToken;

    public InventoryController(
            InventoryService service,
            @Value("${security.internal.token}") String internalToken
    ) {
        this.service = service;
        this.internalToken = internalToken;
    }

    @GetMapping("/product/{productId}")
    @Operation(summary = "Public: get live stock availability for a product")
    public ResponseEntity<InventoryResponse> getByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(service.getByProductId(productId));
    }

    @GetMapping("/availability")
    @Operation(summary = "Public: batch stock availability lookup")
    public ResponseEntity<List<InventoryResponse>> getBatch(@RequestParam List<Long> productIds) {
        return ResponseEntity.ok(service.getBatchAvailability(productIds));
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Farmer: list inventory for all own products")
    public ResponseEntity<List<InventoryResponse>> listMine(Authentication auth) {
        return ResponseEntity.ok(service.listMine((Long) auth.getPrincipal()));
    }

    @GetMapping("/mine/low-stock")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Farmer: list low-stock products")
    public ResponseEntity<List<InventoryResponse>> listLowStock(Authentication auth) {
        return ResponseEntity.ok(service.listLowStockMine((Long) auth.getPrincipal()));
    }

    @PutMapping("/product/{productId}")
    @PreAuthorize("hasAnyRole('FARMER','ADMIN')")
    @Operation(summary = "Farmer (owner) or Admin: update available stock and threshold")
    public ResponseEntity<InventoryResponse> updateStock(
            @PathVariable Long productId,
            @Valid @RequestBody UpdateStockRequest request,
            Authentication auth
    ) {
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> RoleConstants.ROLE_ADMIN.equals(a.getAuthority()));
        return ResponseEntity.ok(service.updateStock(productId, (Long) auth.getPrincipal(), isAdmin, request));
    }

    @GetMapping("/product/{productId}/movements")
    @PreAuthorize("hasAnyRole('FARMER','ADMIN')")
    @Operation(summary = "Farmer (owner) or Admin: inspect stock movement audit ledger")
    public ResponseEntity<List<StockMovementResponse>> movements(@PathVariable Long productId, Authentication auth) {
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> RoleConstants.ROLE_ADMIN.equals(a.getAuthority()));
        return ResponseEntity.ok(service.getMovements(productId, (Long) auth.getPrincipal(), isAdmin));
    }

    @PostMapping("/internal/reserve")
    @Operation(hidden = true)
    public ResponseEntity<Map<String, String>> reserve(
            @Valid @RequestBody ReserveStockRequest request,
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        validateInternalToken(token);
        service.reserveStock(request);
        return ResponseEntity.ok(Map.of("status", "RESERVED"));
    }

    @PostMapping("/internal/commit/{orderId}")
    @Operation(hidden = true)
    public ResponseEntity<Map<String, String>> commit(
            @PathVariable Long orderId,
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        validateInternalToken(token);
        service.commitOrderReservations(orderId);
        return ResponseEntity.ok(Map.of("status", "COMMITTED"));
    }

    @PostMapping("/internal/release/{orderId}")
    @Operation(hidden = true)
    public ResponseEntity<Map<String, String>> release(
            @PathVariable Long orderId,
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        validateInternalToken(token);
        service.releaseOrderReservations(orderId, "Released via internal API");
        return ResponseEntity.ok(Map.of("status", "RELEASED"));
    }

    @PostMapping("/internal/release/{orderId}/products")
    @Operation(hidden = true)
    public ResponseEntity<Map<String, String>> releaseProducts(
            @PathVariable Long orderId,
            @RequestBody List<Long> productIds,
            @RequestHeader(value = RoleConstants.HEADER_INTERNAL_TOKEN, required = false) String token
    ) {
        validateInternalToken(token);
        service.releaseOrderProductReservations(orderId, productIds, "Partial farmer cancellation via internal API");
        return ResponseEntity.ok(Map.of("status", "RELEASED"));
    }

    private void validateInternalToken(String provided) {
        if (internalToken == null || internalToken.isBlank() || provided == null || !MessageDigest.isEqual(
                provided.getBytes(StandardCharsets.UTF_8),
                internalToken.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid internal service token.");
        }
    }
}
