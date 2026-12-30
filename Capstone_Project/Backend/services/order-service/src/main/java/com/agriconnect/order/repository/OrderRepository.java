package com.agriconnect.order.repository;

import com.agriconnect.order.entity.Order;
import com.agriconnect.order.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByIdempotencyKey(String idempotencyKey);
    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Order> findByStatusIn(Collection<OrderStatus> statuses);

    @Query("SELECT DISTINCT o FROM Order o JOIN o.items i WHERE i.farmerId = :farmerId ORDER BY o.createdAt DESC")
    List<Order> findOrdersForFarmer(@Param("farmerId") Long farmerId);

    List<Order> findAllByOrderByCreatedAtDesc();
}
