package com.agriconnect.payment.service;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.payment.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.util.List;

@Component
public class OrderLookupClient {

    public record OrderItemSnap(Long productId, Long farmerId) {}
    public record OrderSnapshot(
            Long id, String orderNumber, Long customerId, String status,
            BigDecimal totalAmount, String currency, List<OrderItemSnap> items
    ) {}

    private final RestClient restClient;
    private final String internalToken;

    public OrderLookupClient(
            RestClient.Builder builder,
            @Value("${services.order-url:http://order-service}") String orderUrl,
            @Value("${security.internal.token}") String internalToken
    ) {
        this.restClient = builder.baseUrl(orderUrl).build();
        this.internalToken = internalToken;
    }

    public OrderSnapshot getOrder(Long orderId) {
        try {
            OrderSnapshot body = restClient.get()
                    .uri("/api/orders/internal/{id}", orderId)
                    .header(RoleConstants.HEADER_INTERNAL_TOKEN, internalToken)
                    .retrieve()
                    .body(OrderSnapshot.class);
            if (body == null) throw new ApiException(HttpStatus.NOT_FOUND, "Order not found.");
            return body;
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Order #" + orderId + " not found.");
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "OrderService is unavailable.");
        }
    }
}
