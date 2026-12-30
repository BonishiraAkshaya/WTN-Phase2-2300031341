package com.agriconnect.inventory.service;

import com.agriconnect.inventory.dto.*;
import com.agriconnect.inventory.entity.InventoryItem;
import com.agriconnect.inventory.entity.StockMovement;
import com.agriconnect.inventory.entity.StockReservation;
import com.agriconnect.inventory.exception.ApiException;
import com.agriconnect.inventory.kafka.InventoryEventPublisher;
import com.agriconnect.inventory.repository.InventoryItemRepository;
import com.agriconnect.inventory.repository.StockMovementRepository;
import com.agriconnect.inventory.repository.StockReservationRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class InventoryService {

    private final InventoryItemRepository itemRepository;
    private final StockReservationRepository reservationRepository;
    private final StockMovementRepository movementRepository;
    private final FarmerIdentityClient farmerIdentityClient;
    private final InventoryEventPublisher eventPublisher;

    public InventoryService(
            InventoryItemRepository itemRepository,
            StockReservationRepository reservationRepository,
            StockMovementRepository movementRepository,
            FarmerIdentityClient farmerIdentityClient,
            InventoryEventPublisher eventPublisher
    ) {
        this.itemRepository = itemRepository;
        this.reservationRepository = reservationRepository;
        this.movementRepository = movementRepository;
        this.farmerIdentityClient = farmerIdentityClient;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public void initializeFromProductCreated(Long productId, Long farmerId, String productName, int initialStock, int threshold) {
        if (itemRepository.findByProductId(productId).isPresent()) {
            return;
        }
        InventoryItem item = new InventoryItem();
        item.setProductId(productId);
        item.setFarmerId(farmerId);
        item.setProductName(productName);
        item.setAvailableQty(Math.max(0, initialStock));
        item.setReservedQty(0);
        item.setLowStockThreshold(Math.max(1, threshold));
        try {
            InventoryItem saved = itemRepository.saveAndFlush(item);
            if (initialStock > 0) {
                recordMovement(saved, StockMovement.MovementType.RESTOCK, initialStock, "INIT", "Initial product stock");
            }
            checkLowStock(saved);
        } catch (DataIntegrityViolationException ignored) {
            // Concurrent initialization already succeeded
        }
    }

    @Transactional(readOnly = true)
    public InventoryResponse getByProductId(Long productId) {
        InventoryItem item = itemRepository.findByProductId(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Inventory record not found for product."));
        return toResponse(item);
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> getBatchAvailability(List<Long> productIds) {
        if (productIds == null || productIds.isEmpty()) {
            return List.of();
        }
        return itemRepository.findByProductIdIn(productIds).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> listMine(Long userId) {
        var farmer = farmerIdentityClient.getByUserId(userId);
        return itemRepository.findByFarmerIdOrderByUpdatedAtDesc(farmer.id())
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> listLowStockMine(Long userId) {
        var farmer = farmerIdentityClient.getByUserId(userId);
        return itemRepository.findLowStockByFarmerId(farmer.id())
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public InventoryResponse updateStock(Long productId, Long userId, boolean isAdmin, UpdateStockRequest req) {
        InventoryItem item = itemRepository.findByProductIdForUpdate(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Inventory record not found."));

        if (!isAdmin) {
            var farmer = farmerIdentityClient.getByUserId(userId);
            if (!item.getFarmerId().equals(farmer.id())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You can only manage inventory for your own products.");
            }
        }

        int oldQty = item.getAvailableQty();
        int newQty = req.availableQty();
        int delta = newQty - oldQty;

        item.setAvailableQty(newQty);
        if (req.lowStockThreshold() != null) {
            item.setLowStockThreshold(req.lowStockThreshold());
        }

        InventoryItem saved = itemRepository.save(item);
        if (delta != 0) {
            recordMovement(saved,
                    delta > 0 ? StockMovement.MovementType.RESTOCK : StockMovement.MovementType.ADJUSTMENT,
                    delta, "MANUAL", req.note() != null ? req.note().trim() : "Farmer stock update");
        }
        checkLowStock(saved);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<StockMovementResponse> getMovements(Long productId, Long userId, boolean isAdmin) {
        InventoryItem item = itemRepository.findByProductId(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Inventory record not found."));
        if (!isAdmin) {
            var farmer = farmerIdentityClient.getByUserId(userId);
            if (!item.getFarmerId().equals(farmer.id())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You can only view stock movements for your own products.");
            }
        }
        return movementRepository.findTop50ByInventoryItemIdOrderByCreatedAtDesc(item.getId())
                .stream()
                .map(m -> new StockMovementResponse(
                        m.getId(), m.getMovementType().name(), m.getQuantityDelta(),
                        m.getReferenceId(), m.getNote(), m.getCreatedAt()))
                .toList();
    }

    @Transactional
    public void reserveStock(ReserveStockRequest request) {
        List<ReserveStockRequest.LineItem> sortedLines = request.items().stream()
                .sorted(Comparator.comparing(ReserveStockRequest.LineItem::productId))
                .toList();
        for (ReserveStockRequest.LineItem line : sortedLines) {
            Optional<StockReservation> existing = reservationRepository
                    .findByOrderIdAndProductId(request.orderId(), line.productId());
            if (existing.isPresent()) {
                continue; // Idempotent for duplicate reservation requests
            }

            InventoryItem item = itemRepository.findByProductIdForUpdate(line.productId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                            "Inventory not found for product #" + line.productId()));

            if (item.getAvailableQty() < line.quantity()) {
                throw new ApiException(HttpStatus.CONFLICT,
                        "Insufficient stock for " + item.getProductName()
                                + " (available: " + item.getAvailableQty() + ", requested: " + line.quantity() + ").");
            }

            item.setAvailableQty(item.getAvailableQty() - line.quantity());
            item.setReservedQty(item.getReservedQty() + line.quantity());
            itemRepository.save(item);

            StockReservation res = new StockReservation();
            res.setOrderId(request.orderId());
            res.setProductId(line.productId());
            res.setQuantity(line.quantity());
            res.setStatus(StockReservation.Status.RESERVED);
            reservationRepository.save(res);

            recordMovement(item, StockMovement.MovementType.RESERVE, -line.quantity(),
                    "ORDER-" + request.orderId(), "Reserved for order #" + request.orderId());
            checkLowStock(item);
        }
    }

    @Transactional
    public void commitOrderReservations(Long orderId) {
        List<StockReservation> list = reservationRepository.findByOrderId(orderId);
        for (StockReservation res : list) {
            if (res.getStatus() != StockReservation.Status.RESERVED) {
                continue;
            }
            InventoryItem item = itemRepository.findByProductIdForUpdate(res.getProductId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Inventory record missing."));
            item.setReservedQty(Math.max(0, item.getReservedQty() - res.getQuantity()));
            itemRepository.save(item);

            res.setStatus(StockReservation.Status.COMMITTED);
            reservationRepository.save(res);

            recordMovement(item, StockMovement.MovementType.SALE, 0,
                    "ORDER-" + orderId, "Committed sale for order #" + orderId);
        }
    }

    @Transactional
    public void releaseOrderReservations(Long orderId, String reason) {
        releaseReservations(reservationRepository.findByOrderId(orderId), orderId, reason);
    }

    @Transactional
    public void releaseOrderProductReservations(Long orderId, List<Long> productIds, String reason) {
        if (productIds == null || productIds.isEmpty()) {
            return;
        }
        Set<Long> targetProducts = Set.copyOf(productIds);
        List<StockReservation> matching = reservationRepository.findByOrderId(orderId).stream()
                .filter(res -> targetProducts.contains(res.getProductId()))
                .toList();
        releaseReservations(matching, orderId, reason);
    }

    private void releaseReservations(List<StockReservation> list, Long orderId, String reason) {
        for (StockReservation res : list) {
            if (res.getStatus() == StockReservation.Status.RELEASED) {
                continue;
            }
            InventoryItem item = itemRepository.findByProductIdForUpdate(res.getProductId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Inventory record missing."));
            if (res.getStatus() == StockReservation.Status.RESERVED) {
                item.setReservedQty(Math.max(0, item.getReservedQty() - res.getQuantity()));
            }
            item.setAvailableQty(item.getAvailableQty() + res.getQuantity());
            itemRepository.save(item);

            res.setStatus(StockReservation.Status.RELEASED);
            reservationRepository.save(res);

            recordMovement(item, StockMovement.MovementType.RELEASE, res.getQuantity(),
                    "ORDER-" + orderId, reason != null ? reason : "Released reservation for order #" + orderId);
        }
    }

    private void checkLowStock(InventoryItem item) {
        if (item.getAvailableQty() <= item.getLowStockThreshold()) {
            eventPublisher.publishLowStock(
                    item.getProductId(), item.getFarmerId(), item.getProductName(),
                    item.getAvailableQty(), item.getLowStockThreshold());
        }
    }

    private void recordMovement(InventoryItem item, StockMovement.MovementType type, int delta, String ref, String note) {
        StockMovement m = new StockMovement();
        m.setInventoryItem(item);
        m.setMovementType(type);
        m.setQuantityDelta(delta);
        m.setReferenceId(ref);
        m.setNote(note);
        movementRepository.save(m);
    }

    private InventoryResponse toResponse(InventoryItem i) {
        return new InventoryResponse(
                i.getId(), i.getProductId(), i.getFarmerId(), i.getProductName(),
                i.getAvailableQty(), i.getReservedQty(), i.getLowStockThreshold(),
                i.getAvailableQty() <= i.getLowStockThreshold(),
                i.getAvailableQty() > 0,
                i.getUpdatedAt()
        );
    }
}
