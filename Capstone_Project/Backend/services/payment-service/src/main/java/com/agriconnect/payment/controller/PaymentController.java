package com.agriconnect.payment.controller;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.payment.dto.*;
import com.agriconnect.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@Tag(name = "Payments (Sandbox)", description = "Simulated online payment workflow — no real card storage")
public class PaymentController {

    private final PaymentService service;

    public PaymentController(PaymentService service) {
        this.service = service;
    }

    @PostMapping("/initiate")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Customer: initiate an idempotent sandbox payment for an order")
    public ResponseEntity<PaymentResponse> initiate(
            Authentication auth,
            @Valid @RequestBody InitiatePaymentRequest request,
            @RequestHeader(value = RoleConstants.HEADER_IDEMPOTENCY_KEY, required = false) String idempotencyKey
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.initiate((Long) auth.getPrincipal(), request, idempotencyKey));
    }

    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Customer: complete sandbox payment simulation (SUCCESS or FAILED)")
    public ResponseEntity<PaymentResponse> confirm(
            @PathVariable Long id,
            Authentication auth,
            @Valid @RequestBody ConfirmPaymentRequest request,
            @RequestHeader(value = RoleConstants.HEADER_CORRELATION_ID, required = false) String correlationId
    ) {
        return ResponseEntity.ok(service.confirm(id, (Long) auth.getPrincipal(), request, correlationId));
    }

    @GetMapping("/order/{orderId}")
    @Operation(summary = "Get payment records for an order")
    public ResponseEntity<List<PaymentResponse>> byOrder(@PathVariable Long orderId, Authentication auth) {
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> RoleConstants.ROLE_ADMIN.equals(a.getAuthority()));
        return ResponseEntity.ok(service.getByOrder(orderId, (Long) auth.getPrincipal(), isAdmin));
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Customer: list own payment history")
    public ResponseEntity<List<PaymentResponse>> mine(Authentication auth) {
        return ResponseEntity.ok(service.listMine((Long) auth.getPrincipal()));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: view platform payment ledger")
    public ResponseEntity<List<PaymentResponse>> listAllAdmin() {
        return ResponseEntity.ok(service.listAllAdmin());
    }
}
