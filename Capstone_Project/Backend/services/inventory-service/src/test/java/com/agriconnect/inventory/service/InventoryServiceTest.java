package com.agriconnect.inventory.service;

import com.agriconnect.inventory.dto.ReserveStockRequest;
import com.agriconnect.inventory.dto.UpdateStockRequest;
import com.agriconnect.inventory.entity.InventoryItem;
import com.agriconnect.inventory.entity.ProcessedEvent;
import com.agriconnect.inventory.entity.StockReservation;
import com.agriconnect.inventory.exception.ApiException;
import com.agriconnect.inventory.kafka.InventoryEventListener;
import com.agriconnect.inventory.kafka.InventoryEventPublisher;
import com.agriconnect.inventory.repository.InventoryItemRepository;
import com.agriconnect.inventory.repository.ProcessedEventRepository;
import com.agriconnect.inventory.repository.StockMovementRepository;
import com.agriconnect.inventory.repository.StockReservationRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {

    @Mock
    private InventoryItemRepository itemRepository;
    @Mock
    private StockReservationRepository reservationRepository;
    @Mock
    private StockMovementRepository movementRepository;
    @Mock
    private FarmerIdentityClient farmerIdentityClient;
    @Mock
    private InventoryEventPublisher eventPublisher;

    @InjectMocks
    private InventoryService service;

    @Test
    void reserveStockSucceedsAndTriggersLowStockAlert() {
        InventoryItem item = new InventoryItem();
        item.setId(1L);
        item.setProductId(55L);
        item.setFarmerId(3L);
        item.setProductName("Guntur Red Chilies");
        item.setAvailableQty(20);
        item.setReservedQty(0);
        item.setLowStockThreshold(15);

        when(reservationRepository.findByOrderIdAndProductId(100L, 55L)).thenReturn(Optional.empty());
        when(itemRepository.findByProductIdForUpdate(55L)).thenReturn(Optional.of(item));

        service.reserveStock(new ReserveStockRequest(100L, List.of(new ReserveStockRequest.LineItem(55L, 8))));

        assertEquals(12, item.getAvailableQty());
        assertEquals(8, item.getReservedQty());
        verify(reservationRepository).save(any(StockReservation.class));
        verify(eventPublisher).publishLowStock(55L, 3L, "Guntur Red Chilies", 12, 15);
    }

    @Test
    void reserveStockThrowsConflictWhenInsufficient() {
        InventoryItem item = new InventoryItem();
        item.setProductId(55L);
        item.setProductName("Guntur Red Chilies");
        item.setAvailableQty(4);

        when(reservationRepository.findByOrderIdAndProductId(101L, 55L)).thenReturn(Optional.empty());
        when(itemRepository.findByProductIdForUpdate(55L)).thenReturn(Optional.of(item));

        ApiException ex = assertThrows(ApiException.class, () ->
                service.reserveStock(new ReserveStockRequest(101L, List.of(new ReserveStockRequest.LineItem(55L, 10)))));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(itemRepository, never()).save(any());
    }

    @Test
    void releaseOrderReservationsRestoresAvailableStock() {
        InventoryItem item = new InventoryItem();
        item.setId(1L);
        item.setProductId(55L);
        item.setAvailableQty(12);
        item.setReservedQty(8);

        StockReservation res = new StockReservation();
        res.setOrderId(100L);
        res.setProductId(55L);
        res.setQuantity(8);
        res.setStatus(StockReservation.Status.RESERVED);

        when(reservationRepository.findByOrderId(100L)).thenReturn(List.of(res));
        when(itemRepository.findByProductIdForUpdate(55L)).thenReturn(Optional.of(item));

        service.releaseOrderReservations(100L, "Payment failed");

        assertEquals(20, item.getAvailableQty());
        assertEquals(0, item.getReservedQty());
        assertEquals(StockReservation.Status.RELEASED, res.getStatus());
    }

    @Test
    void updateStockRejectsNonOwnerFarmer() {
        InventoryItem item = new InventoryItem();
        item.setProductId(55L);
        item.setFarmerId(99L);

        when(itemRepository.findByProductIdForUpdate(55L)).thenReturn(Optional.of(item));
        when(farmerIdentityClient.getByUserId(10L))
                .thenReturn(new FarmerIdentityClient.FarmerIdentity(3L, 10L, "My Farm"));

        ApiException ex = assertThrows(ApiException.class, () ->
                service.updateStock(55L, 10L, false, new UpdateStockRequest(50, 10, "Restock")));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void kafkaListenerSkipsDuplicateEventId() {
        ProcessedEventRepository processedRepo = mock(ProcessedEventRepository.class);
        InventoryService invMock = mock(InventoryService.class);
        InventoryEventListener listener = new InventoryEventListener(invMock, processedRepo, new ObjectMapper());

        when(processedRepo.existsById("evt-dup-1")).thenReturn(true);
        String msg = """
                {"eventId":"evt-dup-1","eventType":"agri.product.created","payload":{"productId":55,"farmerId":3,"productName":"Chili","initialStock":20,"lowStockThreshold":5}}
                """;
        listener.onProductCreated(msg);

        verifyNoInteractions(invMock);
        verify(processedRepo, never()).save(any(ProcessedEvent.class));
    }

    @Test
    void releaseOrderReservationsRestoresCommittedStockOnPaidOrderCancellation() {
        InventoryItem item = new InventoryItem();
        item.setId(1L);
        item.setProductId(55L);
        item.setAvailableQty(12);
        item.setReservedQty(0);

        StockReservation res = new StockReservation();
        res.setOrderId(200L);
        res.setProductId(55L);
        res.setQuantity(8);
        res.setStatus(StockReservation.Status.COMMITTED);

        when(reservationRepository.findByOrderId(200L)).thenReturn(List.of(res));
        when(itemRepository.findByProductIdForUpdate(55L)).thenReturn(Optional.of(item));

        service.releaseOrderReservations(200L, "Paid order cancelled");

        assertEquals(20, item.getAvailableQty());
        assertEquals(0, item.getReservedQty());
        assertEquals(StockReservation.Status.RELEASED, res.getStatus());
    }

    @Test
    void releaseOrderProductReservationsReleasesOnlyTargetedProducts() {
        InventoryItem item1 = new InventoryItem();
        item1.setProductId(55L);
        item1.setAvailableQty(10);
        item1.setReservedQty(0);

        StockReservation res1 = new StockReservation();
        res1.setOrderId(201L);
        res1.setProductId(55L);
        res1.setQuantity(5);
        res1.setStatus(StockReservation.Status.COMMITTED);

        StockReservation res2 = new StockReservation();
        res2.setOrderId(201L);
        res2.setProductId(66L);
        res2.setQuantity(3);
        res2.setStatus(StockReservation.Status.COMMITTED);

        when(reservationRepository.findByOrderId(201L)).thenReturn(List.of(res1, res2));
        when(itemRepository.findByProductIdForUpdate(55L)).thenReturn(Optional.of(item1));

        service.releaseOrderProductReservations(201L, List.of(55L), "Partial cancel");

        assertEquals(15, item1.getAvailableQty());
        assertEquals(StockReservation.Status.RELEASED, res1.getStatus());
        assertEquals(StockReservation.Status.COMMITTED, res2.getStatus());
    }

    @Test
    void kafkaListenerPropagatesRuntimeExceptionForRetry() {
        ProcessedEventRepository processedRepo = mock(ProcessedEventRepository.class);
        InventoryService invMock = mock(InventoryService.class);
        InventoryEventListener listener = new InventoryEventListener(invMock, processedRepo, new ObjectMapper());

        when(processedRepo.existsById("evt-err-1")).thenReturn(false);
        doThrow(new RuntimeException("Transient DB error")).when(invMock).commitOrderReservations(300L);

        String msg = """
                {"eventId":"evt-err-1","eventType":"agri.payment.completed","payload":{"orderId":300}}
                """;
        assertThrows(RuntimeException.class, () -> listener.onPaymentCompleted(msg));
        verify(processedRepo, never()).save(any(ProcessedEvent.class));
    }
}
