package com.agriconnect.payment.service;

import com.agriconnect.payment.dto.*;
import com.agriconnect.payment.entity.Payment;
import com.agriconnect.payment.exception.ApiException;
import com.agriconnect.payment.kafka.PaymentEventPublisher;
import com.agriconnect.payment.repository.PaymentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PaymentService {

    private final PaymentRepository repository;
    private final OrderLookupClient orderClient;
    private final PaymentEventPublisher eventPublisher;

    public PaymentService(
            PaymentRepository repository,
            OrderLookupClient orderClient,
            PaymentEventPublisher eventPublisher
    ) {
        this.repository = repository;
        this.orderClient = orderClient;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public PaymentResponse initiate(Long customerId, InitiatePaymentRequest req, String idempotencyKey) {
        String key = (idempotencyKey == null || idempotencyKey.isBlank())
                ? UUID.randomUUID().toString()
                : idempotencyKey.trim();

        Optional<Payment> existing = repository.findByIdempotencyKey(key);
        if (existing.isPresent()) {
            if (!existing.get().getCustomerId().equals(customerId)) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You cannot reuse an idempotency key belonging to another customer.");
            }
            return toResponse(existing.get());
        }

        if (repository.existsByOrderIdAndStatus(req.orderId(), Payment.Status.SUCCESS)) {
            throw new ApiException(HttpStatus.CONFLICT, "This order has already been paid.");
        }
        if (repository.existsByOrderIdAndStatus(req.orderId(), Payment.Status.INITIATED)) {
            throw new ApiException(HttpStatus.CONFLICT, "A payment attempt is already in progress for this order.");
        }

        var order = orderClient.getOrder(req.orderId());
        if (!order.customerId().equals(customerId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only pay for your own orders.");
        }
        if ("PAYMENT_FAILED".equals(order.status())) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Payment failed for this order and reserved stock was released. Please place a new order.");
        }
        if (!"PENDING_PAYMENT".equals(order.status())) {
            throw new ApiException(HttpStatus.CONFLICT, "Order is not awaiting payment (current status: " + order.status() + ").");
        }

        Payment.Method method = parseMethod(req.paymentMethod());
        String farmerIdsCsv = order.items() == null ? "" :
                order.items().stream().map(i -> String.valueOf(i.farmerId())).distinct().collect(Collectors.joining(","));

        Payment payment = new Payment();
        payment.setOrderId(order.id());
        payment.setOrderNumber(order.orderNumber());
        payment.setCustomerId(customerId);
        payment.setIdempotencyKey(key);
        payment.setTransactionRef("SBX-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());
        payment.setAmount(order.totalAmount());
        payment.setPaymentMethod(method);
        payment.setStatus(Payment.Status.INITIATED);
        payment.setAffectedFarmerIds(farmerIdsCsv);

        return toResponse(repository.save(payment));
    }

    @Transactional
    public PaymentResponse confirm(Long paymentId, Long customerId, ConfirmPaymentRequest req, String correlationId) {
        Payment payment = repository.findByIdForUpdate(paymentId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment record not found."));

        if (!payment.getCustomerId().equals(customerId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only confirm your own payments.");
        }
        if (payment.getStatus() == Payment.Status.SUCCESS) {
            return toResponse(payment); // Idempotent
        }
        if (payment.getStatus() == Payment.Status.FAILED) {
            throw new ApiException(HttpStatus.CONFLICT, "This payment attempt has already failed. Place a new order to retry.");
        }
        if (payment.getStatus() == Payment.Status.REFUNDED) {
            throw new ApiException(HttpStatus.CONFLICT, "This payment has already been refunded.");
        }

        String outcome = req.outcome().trim().toUpperCase();
        if ("SUCCESS".equals(outcome)) {
            if (repository.existsByOrderIdAndStatus(payment.getOrderId(), Payment.Status.SUCCESS)) {
                throw new ApiException(HttpStatus.CONFLICT, "This order has already been paid.");
            }
            var order = orderClient.getOrder(payment.getOrderId());
            if (!"PENDING_PAYMENT".equals(order.status())) {
                throw new ApiException(HttpStatus.CONFLICT,
                        "Order is no longer awaiting payment (current status: " + order.status() + ").");
            }
            payment.setStatus(Payment.Status.SUCCESS);
            payment.setFailureReason(null);
            Payment saved = repository.save(payment);
            eventPublisher.publishPaymentCompleted(saved, correlationId);
            return toResponse(saved);
        } else if ("FAILED".equals(outcome)) {
            payment.setStatus(Payment.Status.FAILED);
            payment.setFailureReason(req.failureReason() != null && !req.failureReason().isBlank()
                    ? req.failureReason().trim()
                    : "Simulated sandbox payment failure");
            Payment saved = repository.save(payment);
            eventPublisher.publishPaymentFailed(saved, correlationId);
            return toResponse(saved);
        } else {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Outcome must be SUCCESS or FAILED.");
        }
    }

    @Transactional
    public void refundForCancelledOrder(Long orderId, String reason) {
        List<Payment> payments = repository.findByOrderIdOrderByCreatedAtDesc(orderId);
        String refundReason = "Sandbox refund: " + (reason != null && !reason.isBlank() ? reason.trim() : "Order cancelled");
        for (Payment payment : payments) {
            if (payment.getStatus() == Payment.Status.SUCCESS) {
                payment.setStatus(Payment.Status.REFUNDED);
                payment.setFailureReason(refundReason);
                repository.save(payment);
            } else if (payment.getStatus() == Payment.Status.INITIATED) {
                payment.setStatus(Payment.Status.FAILED);
                payment.setFailureReason("Order cancelled before payment completion");
                repository.save(payment);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getByOrder(Long orderId, Long userId, boolean isAdmin) {
        List<Payment> list = repository.findByOrderIdOrderByCreatedAtDesc(orderId);
        if (!isAdmin && list.stream().anyMatch(p -> !p.getCustomerId().equals(userId))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied.");
        }
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> listMine(Long customerId) {
        return repository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> listAllAdmin() {
        return repository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    private Payment.Method parseMethod(String raw) {
        try {
            return Payment.Method.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Invalid paymentMethod. Use SANDBOX_UPI, SANDBOX_CARD, SANDBOX_NETBANKING, or COD.");
        }
    }

    private PaymentResponse toResponse(Payment p) {
        return new PaymentResponse(
                p.getId(), p.getOrderId(), p.getOrderNumber(), p.getCustomerId(),
                p.getTransactionRef(), p.getAmount(), p.getCurrency(),
                p.getPaymentMethod().name(), p.getStatus().name(), p.getFailureReason(),
                p.getProviderMode(), p.getCreatedAt(), p.getUpdatedAt());
    }
}
