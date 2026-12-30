package com.agriconnect.inventory.repository;

import com.agriconnect.inventory.entity.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    List<StockMovement> findTop50ByInventoryItemIdOrderByCreatedAtDesc(Long inventoryItemId);
}
