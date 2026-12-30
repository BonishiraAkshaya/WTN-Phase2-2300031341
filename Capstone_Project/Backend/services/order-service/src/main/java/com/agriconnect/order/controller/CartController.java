package com.agriconnect.order.controller;

import com.agriconnect.order.dto.CartItemRequest;
import com.agriconnect.order.dto.CartResponse;
import com.agriconnect.order.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Shopping Cart", description = "Customer shopping cart operations")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    @Operation(summary = "Get current customer's shopping cart")
    public ResponseEntity<CartResponse> getCart(Authentication auth) {
        return ResponseEntity.ok(cartService.getCart((Long) auth.getPrincipal()));
    }

    @PostMapping("/items")
    @Operation(summary = "Add product to cart with stock validation")
    public ResponseEntity<CartResponse> addItem(Authentication auth, @Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(cartService.addItem((Long) auth.getPrincipal(), request));
    }

    @PutMapping("/items/{productId}")
    @Operation(summary = "Update cart item quantity")
    public ResponseEntity<CartResponse> updateQty(
            Authentication auth,
            @PathVariable Long productId,
            @RequestBody Map<String, Integer> body
    ) {
        int qty = body.getOrDefault("quantity", 1);
        return ResponseEntity.ok(cartService.updateItemQuantity((Long) auth.getPrincipal(), productId, qty));
    }

    @DeleteMapping("/items/{productId}")
    @Operation(summary = "Remove product from cart")
    public ResponseEntity<CartResponse> removeItem(Authentication auth, @PathVariable Long productId) {
        return ResponseEntity.ok(cartService.removeItem((Long) auth.getPrincipal(), productId));
    }

    @DeleteMapping
    @Operation(summary = "Clear entire cart")
    public ResponseEntity<Map<String, String>> clearCart(Authentication auth) {
        cartService.clearCart((Long) auth.getPrincipal());
        return ResponseEntity.ok(Map.of("message", "Cart cleared."));
    }
}
