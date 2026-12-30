package com.agriconnect.order.service;

import com.agriconnect.order.dto.CartItemRequest;
import com.agriconnect.order.dto.CartResponse;
import com.agriconnect.order.entity.Cart;
import com.agriconnect.order.entity.CartItem;
import com.agriconnect.order.exception.ApiException;
import com.agriconnect.order.repository.CartRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class CartService {

    public static final BigDecimal FREE_DELIVERY_THRESHOLD = new BigDecimal("500.00");
    public static final BigDecimal STANDARD_DELIVERY_FEE = new BigDecimal("40.00");

    private final CartRepository cartRepository;
    private final DownstreamClients clients;

    public CartService(CartRepository cartRepository, DownstreamClients clients) {
        this.cartRepository = cartRepository;
        this.clients = clients;
    }

    @Transactional
    public CartResponse getCart(Long customerId) {
        Cart cart = getOrCreateCart(customerId);
        return buildResponse(cart);
    }

    @Transactional
    public CartResponse addItem(Long customerId, CartItemRequest req) {
        var product = clients.getProduct(req.productId());
        if (!product.active()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This product is no longer active.");
        }

        Cart cart = getOrCreateCart(customerId);
        CartItem existing = cart.getItems().stream()
                .filter(i -> i.getProductId().equals(req.productId()))
                .findFirst()
                .orElse(null);

        int desiredQty = (existing != null ? existing.getQuantity() : 0) + req.quantity();
        validateAvailableStock(req.productId(), desiredQty);

        if (existing != null) {
            existing.setQuantity(desiredQty);
        } else {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setProductId(req.productId());
            item.setQuantity(desiredQty);
            cart.getItems().add(item);
        }

        Cart saved = cartRepository.save(cart);
        return buildResponse(saved);
    }

    @Transactional
    public CartResponse updateItemQuantity(Long customerId, Long productId, int quantity) {
        if (quantity < 1) {
            return removeItem(customerId, productId);
        }
        validateAvailableStock(productId, quantity);
        Cart cart = getOrCreateCart(customerId);
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getProductId().equals(productId))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not in cart."));
        item.setQuantity(quantity);
        return buildResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse removeItem(Long customerId, Long productId) {
        Cart cart = getOrCreateCart(customerId);
        cart.getItems().removeIf(i -> i.getProductId().equals(productId));
        return buildResponse(cartRepository.save(cart));
    }

    @Transactional
    public void clearCart(Long customerId) {
        cartRepository.findByCustomerId(customerId).ifPresent(cart -> {
            cart.getItems().clear();
            cartRepository.save(cart);
        });
    }

    private Cart getOrCreateCart(Long customerId) {
        return cartRepository.findByCustomerId(customerId)
                .orElseGet(() -> {
                    Cart c = new Cart();
                    c.setCustomerId(customerId);
                    return cartRepository.save(c);
                });
    }

    private void validateAvailableStock(Long productId, int desiredQty) {
        List<DownstreamClients.InventorySnapshot> list = clients.getBatchAvailability(List.of(productId));
        if (!list.isEmpty()) {
            int avail = list.get(0).availableQty() != null ? list.get(0).availableQty() : 0;
            if (avail < desiredQty) {
                throw new ApiException(HttpStatus.CONFLICT,
                        "Only " + avail + " unit(s) currently available in stock.");
            }
        }
    }

    private CartResponse buildResponse(Cart cart) {
        List<Long> ids = cart.getItems().stream().map(CartItem::getProductId).toList();
        Map<Long, DownstreamClients.InventorySnapshot> stockMap = clients.getBatchAvailability(ids)
                .stream().collect(Collectors.toMap(DownstreamClients.InventorySnapshot::productId, s -> s, (a, b) -> a));

        List<CartResponse.CartLineResponse> lines = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        int totalUnits = 0;

        for (CartItem ci : cart.getItems()) {
            var p = clients.getProduct(ci.getProductId());
            var inv = stockMap.get(ci.getProductId());
            int avail = inv != null && inv.availableQty() != null ? inv.availableQty() : 0;
            BigDecimal lineTotal = p.unitPrice().multiply(BigDecimal.valueOf(ci.getQuantity())).setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);
            totalUnits += ci.getQuantity();
            lines.add(new CartResponse.CartLineResponse(
                    p.id(), p.farmerId(), p.name(), p.unit(), p.unitPrice(),
                    ci.getQuantity(), lineTotal, avail, avail >= ci.getQuantity(), p.imageUrl()));
        }

        BigDecimal delivery = lines.isEmpty() || subtotal.compareTo(FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : STANDARD_DELIVERY_FEE;
        BigDecimal total = subtotal.add(delivery).setScale(2, RoundingMode.HALF_UP);

        return new CartResponse(cart.getId(), cart.getCustomerId(), lines,
                subtotal.setScale(2, RoundingMode.HALF_UP), delivery, total, totalUnits);
    }
}
