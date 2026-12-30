package com.agriconnect.inventory.repository;

import com.agriconnect.inventory.entity.StockReservation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StockReservationRepository extends JpaRepository<StockReservation, Long> {
    Optional<StockReservation> findByOrderIdAndProductId(Long orderId, Long productId);
    List<StockReservation> findByOrderId(Long orderId);
}
