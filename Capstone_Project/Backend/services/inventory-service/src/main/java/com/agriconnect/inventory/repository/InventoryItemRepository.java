package com.agriconnect.inventory.repository;

import com.agriconnect.inventory.entity.InventoryItem;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InventoryItemRepository extends JpaRepository<InventoryItem, Long> {
    Optional<InventoryItem> findByProductId(Long productId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM InventoryItem i WHERE i.productId = :productId")
    Optional<InventoryItem> findByProductIdForUpdate(@Param("productId") Long productId);
    List<InventoryItem> findByFarmerIdOrderByUpdatedAtDesc(Long farmerId);
    List<InventoryItem> findByProductIdIn(List<Long> productIds);

    @Query("SELECT i FROM InventoryItem i WHERE i.farmerId = :farmerId AND i.availableQty <= i.lowStockThreshold ORDER BY i.availableQty ASC")
    List<InventoryItem> findLowStockByFarmerId(@Param("farmerId") Long farmerId);
}
