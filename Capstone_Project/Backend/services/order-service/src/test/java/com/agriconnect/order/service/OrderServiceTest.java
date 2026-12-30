package com.agriconnect.order.service;

import com.agriconnect.order.dto.PlaceOrderRequest;
import com.agriconnect.order.entity.*;
import com.agriconnect.order.exception.ApiException;
import com.agriconnect.order.kafka.OrderEventListener;
import com.agriconnect.order.kafka.OrderEventPublisher;
import com.agriconnect.order.repository.CartRepository;
import com.agriconnect.order.repository.OrderRepository;
import com.agriconnect.order.repository.ProcessedEventRepository;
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
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private CartRepository cartRepository;
    @Mock
    private DownstreamClients clients;
    @Mock
    private OrderEventPublisher eventPublisher;

    @InjectMocks
    private OrderService service;

    @Test
    void placeOrderReturnsExistingOnDuplicateIdempotencyKey() {
        Order existing = new Order();
        existing.setId(44L);
        existing.setOrderNumber("AG-EXISTING");
        existing.setCustomerId(5L);
        existing.setStatus(OrderStatus.PENDING_PAYMENT);
        existing.setSubtotalAmount(new BigDecimal("240.00"));
        existing.setDeliveryFee(new BigDecimal("40.00"));
        existing.setTotalAmount(new BigDecimal("280.00"));

        when(orderRepository.findByIdempotencyKey("idem-1")).thenReturn(Optional.of(existing));

        var res = service.placeOrder(5L, new PlaceOrderRequest("14 Harvest Rd", null), "idem-1", "corr-1");
        assertEquals("AG-EXISTING", res.orderNumber());
        verifyNoInteractions(clients);
        verify(orderRepository, never()).save(any());
    }

    @Test
    void placeOrderCalculatesBigDecimalTotalsAndReservesStock() {
        Cart cart = new Cart();
        cart.setCustomerId(5L);
        CartItem item = new CartItem();
        item.setCart(cart);
        item.setProductId(1L);
        item.setQuantity(2);
        cart.getItems().add(item);

        when(orderRepository.findByIdempotencyKey("idem-2")).thenReturn(Optional.empty());
        when(cartRepository.findByCustomerId(5L)).thenReturn(Optional.of(cart));
        when(clients.getProduct(1L)).thenReturn(new DownstreamClients.ProductSnapshot(
                1L, 3L, "Kaveri Farm", "Organic Chilies", "KG", new BigDecimal("240.00"), null, true));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(99L);
            return o;
        });

        var res = service.placeOrder(5L, new PlaceOrderRequest("14 Harvest Rd", "Leave at gate"), "idem-2", "corr-2");
        assertEquals(new BigDecimal("480.00"), res.subtotalAmount());
        assertEquals(new BigDecimal("40.00"), res.deliveryFee());
        assertEquals(new BigDecimal("520.00"), res.totalAmount());
        verify(clients).reserveStock(eq(99L), anyList());
        verify(eventPublisher).publishOrderCreated(any(Order.class), eq("corr-2"));
    }

    @Test
    void cancelDeliveredOrderThrowsConflict() {
        Order delivered = new Order();
        delivered.setId(77L);
        delivered.setCustomerId(5L);
        delivered.setStatus(OrderStatus.DELIVERED);
        when(orderRepository.findById(77L)).thenReturn(Optional.of(delivered));

        ApiException ex = assertThrows(ApiException.class, () -> service.cancelOrder(77L, 5L, "Changed mind"));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(clients, never()).releaseStock(anyLong());
    }

    @Test
    void cancelOrderRejectsNonOwner() {
        Order order = new Order();
        order.setId(78L);
        order.setCustomerId(5L);
        order.setStatus(OrderStatus.CONFIRMED);
        when(orderRepository.findById(78L)).thenReturn(Optional.of(order));

        ApiException ex = assertThrows(ApiException.class, () -> service.cancelOrder(78L, 999L, "Hijack"));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void placeOrderRejectsDuplicateIdempotencyKeyOwnedByAnotherCustomer() {
        Order existing = new Order();
        existing.setId(44L);
        existing.setCustomerId(5L);
        when(orderRepository.findByIdempotencyKey("idem-shared")).thenReturn(Optional.of(existing));

        ApiException ex = assertThrows(ApiException.class, () ->
                service.placeOrder(999L, new PlaceOrderRequest("Other Addr", null), "idem-shared", "corr-x"));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void updateFarmerOrderStatusOnlyUpdatesCallingFarmersItemsInMultiFarmerOrder() {
        Order order = new Order();
        order.setId(88L);
        order.setCustomerId(5L);
        order.setStatus(OrderStatus.CONFIRMED);

        OrderItem itemA = new OrderItem();
        itemA.setOrder(order);
        itemA.setProductId(10L);
        itemA.setFarmerId(3L);
        itemA.setProductNameSnapshot("Tomatoes");
        itemA.setUnitSnapshot("KG");
        itemA.setUnitPriceSnapshot(new BigDecimal("50.00"));
        itemA.setQuantity(2);
        itemA.setLineTotal(new BigDecimal("100.00"));
        itemA.setFulfillmentStatus(OrderStatus.CONFIRMED);

        OrderItem itemB = new OrderItem();
        itemB.setOrder(order);
        itemB.setProductId(20L);
        itemB.setFarmerId(4L);
        itemB.setProductNameSnapshot("Onions");
        itemB.setUnitSnapshot("KG");
        itemB.setUnitPriceSnapshot(new BigDecimal("40.00"));
        itemB.setQuantity(1);
        itemB.setLineTotal(new BigDecimal("40.00"));
        itemB.setFulfillmentStatus(OrderStatus.CONFIRMED);

        order.getItems().addAll(List.of(itemA, itemB));

        when(orderRepository.findById(88L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));
        when(clients.getFarmerByUserId(103L)).thenReturn(new DownstreamClients.FarmerIdentity(3L, 103L, "Farm A"));
        when(clients.getFarmerByUserId(104L)).thenReturn(new DownstreamClients.FarmerIdentity(4L, 104L, "Farm B"));

        var res1 = service.updateFarmerOrderStatus(88L, 103L, "PROCESSING", "Packing tomatoes");
        assertEquals("CONFIRMED", res1.status());
        assertEquals(OrderStatus.PROCESSING, itemA.getFulfillmentStatus());
        assertEquals(OrderStatus.CONFIRMED, itemB.getFulfillmentStatus());

        var res2 = service.updateFarmerOrderStatus(88L, 104L, "PROCESSING", "Packing onions");
        assertEquals("PROCESSING", res2.status());
        assertEquals(OrderStatus.PROCESSING, itemB.getFulfillmentStatus());
    }

    @Test
    void partialFarmerCancellationReleasesOnlyThatFarmersStockAndKeepsOrderActive() {
        Order order = new Order();
        order.setId(89L);
        order.setCustomerId(5L);
        order.setStatus(OrderStatus.CONFIRMED);

        OrderItem itemA = new OrderItem();
        itemA.setOrder(order);
        itemA.setProductId(10L);
        itemA.setFarmerId(3L);
        itemA.setFulfillmentStatus(OrderStatus.CONFIRMED);

        OrderItem itemB = new OrderItem();
        itemB.setOrder(order);
        itemB.setProductId(20L);
        itemB.setFarmerId(4L);
        itemB.setFulfillmentStatus(OrderStatus.CONFIRMED);

        order.getItems().addAll(List.of(itemA, itemB));

        when(orderRepository.findById(89L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));
        when(clients.getFarmerByUserId(103L)).thenReturn(new DownstreamClients.FarmerIdentity(3L, 103L, "Farm A"));

        var res = service.updateFarmerOrderStatus(89L, 103L, "CANCELLED", "Out of harvest");
        assertEquals("CONFIRMED", res.status());
        assertEquals(OrderStatus.CANCELLED, itemA.getFulfillmentStatus());
        assertEquals(OrderStatus.CONFIRMED, itemB.getFulfillmentStatus());
        verify(clients).releaseStockForProducts(89L, List.of(10L));
        verify(clients, never()).releaseStock(89L);
    }

    @Test
    void handlePaymentCompletedDoesNotConfirmPaymentFailedOrder() {
        Order failed = new Order();
        failed.setId(90L);
        failed.setCustomerId(5L);
        failed.setStatus(OrderStatus.PAYMENT_FAILED);
        when(orderRepository.findById(90L)).thenReturn(Optional.of(failed));

        service.handlePaymentCompleted(90L);

        assertEquals(OrderStatus.PAYMENT_FAILED, failed.getStatus());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void orderEventListenerPropagatesRuntimeExceptionAndDeduplicates() {
        ProcessedEventRepository processedRepo = mock(ProcessedEventRepository.class);
        OrderService orderMock = mock(OrderService.class);
        OrderEventListener listener = new OrderEventListener(orderMock, processedRepo, new ObjectMapper());

        when(processedRepo.existsById("evt-1")).thenReturn(false);
        doThrow(new RuntimeException("DB down")).when(orderMock).handlePaymentCompleted(10L);

        String msg = """
                {"eventId":"evt-1","eventType":"agri.payment.completed","payload":{"orderId":10}}
                """;
        assertThrows(RuntimeException.class, () -> listener.onPaymentCompleted(msg));
        verify(processedRepo, never()).save(any(ProcessedEvent.class));

        when(processedRepo.existsById("evt-dup")).thenReturn(true);
        String dupMsg = """
                {"eventId":"evt-dup","eventType":"agri.payment.completed","payload":{"orderId":10}}
                """;
        listener.onPaymentCompleted(dupMsg);
        verify(orderMock, times(1)).handlePaymentCompleted(10L);
    }
}
