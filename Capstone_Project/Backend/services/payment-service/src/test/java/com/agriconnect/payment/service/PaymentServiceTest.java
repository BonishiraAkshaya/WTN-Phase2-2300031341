package com.agriconnect.payment.service;

import com.agriconnect.payment.dto.ConfirmPaymentRequest;
import com.agriconnect.payment.dto.InitiatePaymentRequest;
import com.agriconnect.payment.entity.Payment;
import com.agriconnect.payment.entity.ProcessedEvent;
import com.agriconnect.payment.exception.ApiException;
import com.agriconnect.payment.kafka.PaymentEventListener;
import com.agriconnect.payment.kafka.PaymentEventPublisher;
import com.agriconnect.payment.repository.PaymentRepository;
import com.agriconnect.payment.repository.ProcessedEventRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock
    private PaymentRepository repository;
    @Mock
    private OrderLookupClient orderClient;
    @Mock
    private PaymentEventPublisher eventPublisher;

    @InjectMocks
    private PaymentService service;

    @Test
    void initiateBlocksDuplicatePaidOrder() {
        when(repository.findByIdempotencyKey("pay-1")).thenReturn(Optional.empty());
        when(repository.existsByOrderIdAndStatus(10L, Payment.Status.SUCCESS)).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class, () ->
                service.initiate(5L, new InitiatePaymentRequest(10L, "SANDBOX_UPI"), "pay-1"));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void confirmSuccessPublishesCompletedEvent() {
        Payment p = new Payment();
        p.setId(7L);
        p.setOrderId(10L);
        p.setCustomerId(5L);
        p.setAmount(new BigDecimal("520.00"));
        p.setPaymentMethod(Payment.Method.SANDBOX_UPI);
        p.setStatus(Payment.Status.INITIATED);

        when(repository.findByIdForUpdate(7L)).thenReturn(Optional.of(p));
        when(repository.existsByOrderIdAndStatus(10L, Payment.Status.SUCCESS)).thenReturn(false);
        when(orderClient.getOrder(10L)).thenReturn(new OrderLookupClient.OrderSnapshot(
                10L, "AG-10", 5L, "PENDING_PAYMENT", new BigDecimal("520.00"), "INR", List.of()));
        when(repository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        var res = service.confirm(7L, 5L, new ConfirmPaymentRequest("SUCCESS", null), "corr-1");
        assertEquals("SUCCESS", res.status());
        verify(eventPublisher).publishPaymentCompleted(p, "corr-1");
    }

    @Test
    void confirmFailedPublishesFailedEvent() {
        Payment p = new Payment();
        p.setId(8L);
        p.setOrderId(11L);
        p.setCustomerId(5L);
        p.setAmount(new BigDecimal("300.00"));
        p.setPaymentMethod(Payment.Method.SANDBOX_CARD);
        p.setStatus(Payment.Status.INITIATED);

        when(repository.findByIdForUpdate(8L)).thenReturn(Optional.of(p));
        when(repository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        var res = service.confirm(8L, 5L, new ConfirmPaymentRequest("FAILED", "Insufficient balance"), "corr-2");
        assertEquals("FAILED", res.status());
        assertEquals("Insufficient balance", res.failureReason());
        verify(eventPublisher).publishPaymentFailed(p, "corr-2");
    }

    @Test
    void initiateRejectsDuplicateIdempotencyKeyOwnedByAnotherCustomer() {
        Payment existing = new Payment();
        existing.setId(1L);
        existing.setCustomerId(5L);
        when(repository.findByIdempotencyKey("pay-shared")).thenReturn(Optional.of(existing));

        ApiException ex = assertThrows(ApiException.class, () ->
                service.initiate(999L, new InitiatePaymentRequest(10L, "SANDBOX_UPI"), "pay-shared"));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void initiateBlocksRetryOnPaymentFailedOrder() {
        when(repository.findByIdempotencyKey("pay-retry")).thenReturn(Optional.empty());
        when(repository.existsByOrderIdAndStatus(10L, Payment.Status.SUCCESS)).thenReturn(false);
        when(repository.existsByOrderIdAndStatus(10L, Payment.Status.INITIATED)).thenReturn(false);
        when(orderClient.getOrder(10L)).thenReturn(new OrderLookupClient.OrderSnapshot(
                10L, "AG-10", 5L, "PAYMENT_FAILED", new BigDecimal("520.00"), "INR", List.of()));

        ApiException ex = assertThrows(ApiException.class, () ->
                service.initiate(5L, new InitiatePaymentRequest(10L, "SANDBOX_UPI"), "pay-retry"));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void initiateBlocksConcurrentInProgressPayment() {
        when(repository.findByIdempotencyKey("pay-2")).thenReturn(Optional.empty());
        when(repository.existsByOrderIdAndStatus(10L, Payment.Status.SUCCESS)).thenReturn(false);
        when(repository.existsByOrderIdAndStatus(10L, Payment.Status.INITIATED)).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class, () ->
                service.initiate(5L, new InitiatePaymentRequest(10L, "SANDBOX_UPI"), "pay-2"));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void confirmBlocksSuccessIfOrderAlreadyCancelled() {
        Payment p = new Payment();
        p.setId(9L);
        p.setOrderId(12L);
        p.setCustomerId(5L);
        p.setStatus(Payment.Status.INITIATED);

        when(repository.findByIdForUpdate(9L)).thenReturn(Optional.of(p));
        when(repository.existsByOrderIdAndStatus(12L, Payment.Status.SUCCESS)).thenReturn(false);
        when(orderClient.getOrder(12L)).thenReturn(new OrderLookupClient.OrderSnapshot(
                12L, "AG-12", 5L, "CANCELLED", new BigDecimal("100.00"), "INR", List.of()));

        ApiException ex = assertThrows(ApiException.class, () ->
                service.confirm(9L, 5L, new ConfirmPaymentRequest("SUCCESS", null), "corr-3"));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(eventPublisher, never()).publishPaymentCompleted(any(), any());
    }

    @Test
    void refundForCancelledOrderMarksSuccessRefundedAndInitiatedFailed() {
        Payment paid = new Payment();
        paid.setId(1L);
        paid.setOrderId(50L);
        paid.setStatus(Payment.Status.SUCCESS);

        Payment pending = new Payment();
        pending.setId(2L);
        pending.setOrderId(50L);
        pending.setStatus(Payment.Status.INITIATED);

        when(repository.findByOrderIdOrderByCreatedAtDesc(50L)).thenReturn(List.of(paid, pending));

        service.refundForCancelledOrder(50L, "Changed mind");

        assertEquals(Payment.Status.REFUNDED, paid.getStatus());
        assertTrue(paid.getFailureReason().contains("Sandbox refund"));
        assertEquals(Payment.Status.FAILED, pending.getStatus());
        verify(repository, times(2)).save(any(Payment.class));
    }

    @Test
    void paymentEventListenerDeduplicatesOrderCancelledEvent() {
        ProcessedEventRepository processedRepo = mock(ProcessedEventRepository.class);
        PaymentService payMock = mock(PaymentService.class);
        PaymentEventListener listener = new PaymentEventListener(payMock, processedRepo, new ObjectMapper());

        when(processedRepo.existsById("evt-cancel-1")).thenReturn(false).thenReturn(true);
        String msg = """
                {"eventId":"evt-cancel-1","eventType":"agri.order.cancelled","payload":{"orderId":50,"reason":"Customer cancelled"}}
                """;
        listener.onOrderCancelled(msg);
        listener.onOrderCancelled(msg);

        verify(payMock, times(1)).refundForCancelledOrder(50L, "Customer cancelled");
        verify(processedRepo, times(1)).save(any(ProcessedEvent.class));
    }
}
