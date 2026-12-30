package com.agriconnect.order.service;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.order.dto.FarmerSalesReportResponse;
import com.agriconnect.order.dto.OrderResponse;
import com.agriconnect.order.dto.PlaceOrderRequest;
import com.agriconnect.order.entity.*;
import com.agriconnect.order.exception.ApiException;
import com.agriconnect.order.kafka.OrderEventPublisher;
import com.agriconnect.order.repository.CartRepository;
import com.agriconnect.order.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class OrderService {

    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED_TRANSITIONS = Map.of(
            OrderStatus.PENDING_PAYMENT, Set.of(OrderStatus.CONFIRMED, OrderStatus.PAYMENT_FAILED, OrderStatus.CANCELLED),
            OrderStatus.PAYMENT_FAILED, Set.of(OrderStatus.CANCELLED),
            OrderStatus.CONFIRMED, Set.of(OrderStatus.PROCESSING, OrderStatus.CANCELLED),
            OrderStatus.PROCESSING, Set.of(OrderStatus.PACKED, OrderStatus.CANCELLED),
            OrderStatus.PACKED, Set.of(OrderStatus.SHIPPED),
            OrderStatus.SHIPPED, Set.of(OrderStatus.DELIVERED),
            OrderStatus.DELIVERED, Set.of(),
            OrderStatus.CANCELLED, Set.of()
    );

    private static final Map<OrderStatus, Integer> FULFILLMENT_RANK = Map.of(
            OrderStatus.PENDING_PAYMENT, 0,
            OrderStatus.CONFIRMED, 1,
            OrderStatus.PROCESSING, 2,
            OrderStatus.PACKED, 3,
            OrderStatus.SHIPPED, 4,
            OrderStatus.DELIVERED, 5
    );

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final DownstreamClients clients;
    private final OrderEventPublisher eventPublisher;

    public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository,
            DownstreamClients clients,
            OrderEventPublisher eventPublisher
    ) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.clients = clients;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public OrderResponse placeOrder(Long customerId, PlaceOrderRequest req, String idempotencyKey, String correlationId) {
        String key = (idempotencyKey == null || idempotencyKey.isBlank())
                ? UUID.randomUUID().toString()
                : idempotencyKey.trim();

        Optional<Order> duplicate = orderRepository.findByIdempotencyKey(key);
        if (duplicate.isPresent()) {
            if (!duplicate.get().getCustomerId().equals(customerId)) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You cannot reuse an idempotency key belonging to another customer.");
            }
            return toResponse(duplicate.get());
        }

        Cart cart = cartRepository.findByCustomerId(customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Your shopping cart is empty."));
        if (cart.getItems().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Your shopping cart is empty.");
        }

        Order order = new Order();
        order.setCustomerId(customerId);
        order.setIdempotencyKey(key);
        order.setOrderNumber("AG-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setStatus(OrderStatus.PENDING_PAYMENT);
        order.setShippingAddressSnapshot(req.shippingAddress().trim());
        order.setNotes(req.notes() == null ? null : req.notes().trim());

        BigDecimal subtotal = BigDecimal.ZERO;
        List<DownstreamClients.ReserveLine> reserveLines = new ArrayList<>();

        for (CartItem ci : cart.getItems()) {
            var p = clients.getProduct(ci.getProductId());
            if (!p.active()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, p.name() + " is no longer available.");
            }
            BigDecimal lineTotal = p.unitPrice().multiply(BigDecimal.valueOf(ci.getQuantity())).setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProductId(p.id());
            oi.setFarmerId(p.farmerId());
            oi.setProductNameSnapshot(p.name());
            oi.setUnitSnapshot(p.unit());
            oi.setUnitPriceSnapshot(p.unitPrice());
            oi.setQuantity(ci.getQuantity());
            oi.setLineTotal(lineTotal);
            oi.setFulfillmentStatus(OrderStatus.PENDING_PAYMENT);
            order.getItems().add(oi);
            reserveLines.add(new DownstreamClients.ReserveLine(p.id(), ci.getQuantity()));
        }

        BigDecimal delivery = subtotal.compareTo(CartService.FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : CartService.STANDARD_DELIVERY_FEE;
        order.setSubtotalAmount(subtotal.setScale(2, RoundingMode.HALF_UP));
        order.setDeliveryFee(delivery);
        order.setTotalAmount(subtotal.add(delivery).setScale(2, RoundingMode.HALF_UP));

        addHistory(order, null, OrderStatus.PENDING_PAYMENT, customerId, RoleConstants.CUSTOMER, "Order placed");
        Order saved = orderRepository.save(order);

        try {
            clients.reserveStock(saved.getId(), reserveLines);
        } catch (RuntimeException ex) {
            orderRepository.delete(saved);
            throw ex;
        }

        cart.getItems().clear();
        cartRepository.save(cart);

        eventPublisher.publishOrderCreated(saved, correlationId);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listMine(Long customerId) {
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderForActor(Long orderId, Long userId, String role) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found."));

        if (RoleConstants.ADMIN.equalsIgnoreCase(role)) {
            return toResponse(order);
        }
        if (RoleConstants.CUSTOMER.equalsIgnoreCase(role)) {
            if (!order.getCustomerId().equals(userId)) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You can only view your own orders.");
            }
            return toResponse(order);
        }
        if (RoleConstants.FARMER.equalsIgnoreCase(role)) {
            var farmer = clients.getFarmerByUserId(userId);
            boolean ownsItem = order.getItems().stream().anyMatch(i -> i.getFarmerId().equals(farmer.id()));
            if (!ownsItem) {
                throw new ApiException(HttpStatus.FORBIDDEN, "This order does not include your products.");
            }
            return toResponse(order);
        }
        throw new ApiException(HttpStatus.FORBIDDEN, "Access denied.");
    }

    @Transactional(readOnly = true)
    public OrderResponse getInternalOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found."));
        return toResponse(order);
    }

    @Transactional
    public OrderResponse cancelOrder(Long orderId, Long customerId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found."));
        if (!order.getCustomerId().equals(customerId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only cancel your own orders.");
        }
        transition(order, OrderStatus.CANCELLED, customerId, RoleConstants.CUSTOMER,
                reason != null && !reason.isBlank() ? reason.trim() : "Cancelled by customer");
        for (OrderItem item : order.getItems()) {
            item.setFulfillmentStatus(OrderStatus.CANCELLED);
        }
        Order saved = orderRepository.save(order);
        clients.releaseStock(saved.getId());
        eventPublisher.publishOrderCancelled(saved, reason != null ? reason : "Cancelled by customer");
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listForFarmer(Long userId) {
        var farmer = clients.getFarmerByUserId(userId);
        return orderRepository.findOrdersForFarmer(farmer.id()).stream().map(this::toResponse).toList();
    }

    @Transactional
    public OrderResponse updateFarmerOrderStatus(Long orderId, Long userId, String nextStatusRaw, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found."));
        var farmer = clients.getFarmerByUserId(userId);
        List<OrderItem> farmerItems = order.getItems().stream()
                .filter(i -> i.getFarmerId().equals(farmer.id()))
                .toList();
        if (farmerItems.isEmpty()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only update orders containing your products.");
        }

        OrderStatus target = parseStatus(nextStatusRaw);
        if (target == OrderStatus.CONFIRMED || target == OrderStatus.PAYMENT_FAILED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Payment status transitions are controlled by PaymentService.");
        }

        OrderStatus previousOrderStatus = order.getStatus();
        OrderStatus previousItemStatus = effectiveItemStatus(farmerItems.get(0), order);

        for (OrderItem item : farmerItems) {
            OrderStatus currentItemStatus = effectiveItemStatus(item, order);
            Set<OrderStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(currentItemStatus, Set.of());
            if (!allowed.contains(target)) {
                throw new ApiException(HttpStatus.CONFLICT,
                        "Invalid order transition from " + currentItemStatus + " to " + target + ".");
            }
        }
        for (OrderItem item : farmerItems) {
            item.setFulfillmentStatus(target);
        }

        String historyReason = "Farmer #" + farmer.id()
                + (reason != null && !reason.isBlank() ? ": " + reason.trim() : "");

        boolean allCancelled = order.getItems().stream()
                .allMatch(i -> effectiveItemStatus(i, order) == OrderStatus.CANCELLED);

        if (allCancelled) {
            order.setStatus(OrderStatus.CANCELLED);
            addHistory(order, previousOrderStatus, OrderStatus.CANCELLED, userId, RoleConstants.FARMER, historyReason);
            Order saved = orderRepository.save(order);
            clients.releaseStock(saved.getId());
            eventPublisher.publishOrderCancelled(saved, reason != null ? reason : "Cancelled by farmer");
            return toResponse(saved);
        }

        OrderStatus aggregate = computeAggregateActiveStatus(order);
        order.setStatus(aggregate);
        addHistory(order, previousItemStatus, target, userId, RoleConstants.FARMER, historyReason);
        Order saved = orderRepository.save(order);

        if (target == OrderStatus.CANCELLED) {
            List<Long> cancelledProductIds = farmerItems.stream()
                    .map(OrderItem::getProductId)
                    .distinct()
                    .toList();
            clients.releaseStockForProducts(saved.getId(), cancelledProductIds);
        }
        eventPublisher.publishStatusUpdated(saved, previousOrderStatus.name(), aggregate.name(), userId, RoleConstants.FARMER, historyReason);
        return toResponse(saved);
    }

    @Transactional
    public void handlePaymentCompleted(Long orderId) {
        orderRepository.findById(orderId).ifPresent(order -> {
            if (order.getStatus() == OrderStatus.PENDING_PAYMENT) {
                OrderStatus prev = order.getStatus();
                transition(order, OrderStatus.CONFIRMED, null, "SYSTEM", "Payment completed");
                for (OrderItem item : order.getItems()) {
                    if (item.getFulfillmentStatus() != OrderStatus.CANCELLED) {
                        item.setFulfillmentStatus(OrderStatus.CONFIRMED);
                    }
                }
                Order saved = orderRepository.save(order);
                eventPublisher.publishStatusUpdated(saved, prev.name(), OrderStatus.CONFIRMED.name(), null, "SYSTEM", "Payment completed");
            }
        });
    }

    @Transactional
    public void handlePaymentFailed(Long orderId, String reason) {
        orderRepository.findById(orderId).ifPresent(order -> {
            if (order.getStatus() == OrderStatus.PENDING_PAYMENT) {
                OrderStatus prev = order.getStatus();
                transition(order, OrderStatus.PAYMENT_FAILED, null, "SYSTEM", reason);
                for (OrderItem item : order.getItems()) {
                    item.setFulfillmentStatus(OrderStatus.PAYMENT_FAILED);
                }
                Order saved = orderRepository.save(order);
                eventPublisher.publishStatusUpdated(saved, prev.name(), OrderStatus.PAYMENT_FAILED.name(), null, "SYSTEM", reason);
            }
        });
    }

    @Transactional(readOnly = true)
    public FarmerSalesReportResponse getFarmerSalesReport(Long userId) {
        var farmer = clients.getFarmerByUserId(userId);
        List<Order> orders = orderRepository.findOrdersForFarmer(farmer.id());

        long totalOrders = 0;
        long activeOrders = 0;
        long deliveredOrders = 0;
        BigDecimal totalRevenue = BigDecimal.ZERO;

        Map<Long, ProductAgg> byProduct = new LinkedHashMap<>();
        Map<String, DayAgg> byDay = new TreeMap<>();
        DateTimeFormatter fmt = DateTimeFormatter.ISO_LOCAL_DATE.withZone(ZoneOffset.UTC);

        for (Order o : orders) {
            if (o.getStatus() == OrderStatus.CANCELLED || o.getStatus() == OrderStatus.PAYMENT_FAILED) {
                continue;
            }
            List<OrderItem> activeFarmerItems = o.getItems().stream()
                    .filter(item -> item.getFarmerId().equals(farmer.id()))
                    .filter(item -> {
                        OrderStatus st = effectiveItemStatus(item, o);
                        return st != OrderStatus.CANCELLED && st != OrderStatus.PAYMENT_FAILED;
                    })
                    .toList();
            if (activeFarmerItems.isEmpty()) {
                continue;
            }

            totalOrders++;
            boolean allFarmerItemsDelivered = activeFarmerItems.stream()
                    .allMatch(item -> effectiveItemStatus(item, o) == OrderStatus.DELIVERED);
            if (allFarmerItemsDelivered) deliveredOrders++;
            else activeOrders++;

            BigDecimal farmerOrderRev = BigDecimal.ZERO;
            for (OrderItem item : activeFarmerItems) {
                farmerOrderRev = farmerOrderRev.add(item.getLineTotal());
                if (effectiveItemStatus(item, o) != OrderStatus.PENDING_PAYMENT) {
                    byProduct.computeIfAbsent(item.getProductId(), k -> new ProductAgg(item.getProductId(), item.getProductNameSnapshot()))
                            .add(item.getQuantity(), item.getLineTotal());
                }
            }
            boolean anyPaid = activeFarmerItems.stream()
                    .anyMatch(item -> effectiveItemStatus(item, o) != OrderStatus.PENDING_PAYMENT);
            if (anyPaid) {
                totalRevenue = totalRevenue.add(farmerOrderRev);
                String day = fmt.format(o.getCreatedAt());
                byDay.computeIfAbsent(day, DayAgg::new).add(farmerOrderRev);
            }
        }

        List<FarmerSalesReportResponse.TopProductSales> topProducts = byProduct.values().stream()
                .sorted(Comparator.comparing((ProductAgg p) -> p.revenue).reversed())
                .limit(6)
                .map(p -> new FarmerSalesReportResponse.TopProductSales(p.id, p.name, p.units, p.revenue))
                .toList();

        List<FarmerSalesReportResponse.DailyRevenue> daily = byDay.values().stream()
                .map(d -> new FarmerSalesReportResponse.DailyRevenue(d.date, d.revenue, d.orders))
                .toList();

        return new FarmerSalesReportResponse(totalOrders, activeOrders, deliveredOrders,
                totalRevenue.setScale(2, RoundingMode.HALF_UP), topProducts, daily);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listAllAdmin() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getCompletedOrderStats() {
        List<Order> completed = orderRepository.findByStatusIn(List.of(
                OrderStatus.CONFIRMED, OrderStatus.PROCESSING, OrderStatus.PACKED,
                OrderStatus.SHIPPED, OrderStatus.DELIVERED));
        DateTimeFormatter fmt = DateTimeFormatter.ISO_LOCAL_DATE.withZone(ZoneOffset.UTC);
        Set<String> distinctDays = new HashSet<>();
        for (Order o : completed) {
            if (o.getCreatedAt() != null) {
                distinctDays.add(fmt.format(o.getCreatedAt()));
            }
        }
        return Map.of(
                "observedOrders", completed.size(),
                "observedDays", distinctDays.size()
        );
    }

    private void transition(Order order, OrderStatus target, Long userId, String role, String reason) {
        OrderStatus current = order.getStatus();
        Set<OrderStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(current, Set.of());
        if (!allowed.contains(target)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Invalid order transition from " + current + " to " + target + ".");
        }
        order.setStatus(target);
        addHistory(order, current, target, userId, role, reason);
    }

    private void addHistory(Order order, OrderStatus from, OrderStatus to, Long userId, String role, String reason) {
        OrderStatusHistory h = new OrderStatusHistory();
        h.setOrder(order);
        h.setFromStatus(from != null ? from.name() : null);
        h.setToStatus(to.name());
        h.setChangedByUserId(userId);
        h.setChangedByRole(role);
        h.setReason(reason);
        order.getStatusHistory().add(h);
    }

    private OrderStatus parseStatus(String raw) {
        try {
            return OrderStatus.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid order status: " + raw);
        }
    }

    private OrderStatus effectiveItemStatus(OrderItem item, Order order) {
        return item.getFulfillmentStatus() != null ? item.getFulfillmentStatus() : order.getStatus();
    }

    private OrderStatus computeAggregateActiveStatus(Order order) {
        return order.getItems().stream()
                .map(i -> effectiveItemStatus(i, order))
                .filter(s -> s != OrderStatus.CANCELLED && s != OrderStatus.PAYMENT_FAILED)
                .min(Comparator.comparingInt(s -> FULFILLMENT_RANK.getOrDefault(s, 0)))
                .orElse(order.getStatus());
    }

    private OrderResponse toResponse(Order o) {
        List<OrderResponse.OrderItemDto> items = o.getItems().stream()
                .map(i -> new OrderResponse.OrderItemDto(
                        i.getId(), i.getProductId(), i.getFarmerId(), i.getProductNameSnapshot(),
                        i.getUnitSnapshot(), i.getUnitPriceSnapshot(), i.getQuantity(), i.getLineTotal(),
                        effectiveItemStatus(i, o).name()))
                .toList();
        List<OrderResponse.StatusHistoryDto> history = o.getStatusHistory().stream()
                .map(h -> new OrderResponse.StatusHistoryDto(
                        h.getFromStatus(), h.getToStatus(), h.getChangedByUserId(),
                        h.getChangedByRole(), h.getReason(), h.getCreatedAt()))
                .toList();
        return new OrderResponse(
                o.getId(), o.getOrderNumber(), o.getCustomerId(), o.getStatus().name(),
                o.getSubtotalAmount(), o.getDeliveryFee(), o.getTotalAmount(), o.getCurrency(),
                o.getShippingAddressSnapshot(), o.getNotes(), items, history, o.getCreatedAt(), o.getUpdatedAt());
    }

    private static class ProductAgg {
        final Long id;
        final String name;
        long units = 0;
        BigDecimal revenue = BigDecimal.ZERO;
        ProductAgg(Long id, String name) { this.id = id; this.name = name; }
        void add(int qty, BigDecimal rev) { units += qty; revenue = revenue.add(rev); }
    }

    private static class DayAgg {
        final String date;
        BigDecimal revenue = BigDecimal.ZERO;
        long orders = 0;
        DayAgg(String date) { this.date = date; }
        void add(BigDecimal rev) { revenue = revenue.add(rev); orders++; }
    }
}
