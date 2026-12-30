package com.agriconnect.gateway.filter;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.gateway.security.GatewayJwtValidator;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.web.reactive.function.client.ClientResponse;
import org.springframework.web.reactive.function.client.ExchangeFunction;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class JwtAuthenticationGlobalFilterTest {

    private static final String SECRET = "test-gateway-jwt-secret-key-minimum-32-bytes";

    private String mintToken(String userId, String role) {
        return Jwts.builder()
                .subject(userId)
                .claim("email", "user@example.com")
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 600_000))
                .signWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }

    @Test
    void blocksExternalAccessToInternalEndpoints() {
        GatewayJwtValidator validator = new GatewayJwtValidator(SECRET);
        JwtAuthenticationGlobalFilter filter = new JwtAuthenticationGlobalFilter(validator, new ObjectMapper());
        GatewayFilterChain chain = mock(GatewayFilterChain.class);

        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/orders/internal/1")
                        .header(RoleConstants.HEADER_INTERNAL_TOKEN, "spoofed")
                        .build()
        );

        filter.filter(exchange, chain).block();
        assertEquals(HttpStatus.FORBIDDEN, exchange.getResponse().getStatusCode());
        verify(chain, never()).filter(any());
    }

    @Test
    void blocksDisabledUserWithValidJwt() {
        GatewayJwtValidator validator = new GatewayJwtValidator(SECRET);
        ExchangeFunction stubExchange = req -> Mono.just(
                ClientResponse.create(HttpStatus.OK)
                        .header(HttpHeaders.CONTENT_TYPE, "application/json")
                        .body("{\"userId\":42,\"enabled\":false}")
                        .build()
        );
        WebClient.Builder webClientBuilder = WebClient.builder().exchangeFunction(stubExchange);

        JwtAuthenticationGlobalFilter filter = new JwtAuthenticationGlobalFilter(
                validator, new ObjectMapper(), webClientBuilder, "internal-secret");
        GatewayFilterChain chain = mock(GatewayFilterChain.class);

        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/orders/mine")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + mintToken("42", "CUSTOMER"))
                        .build()
        );

        filter.filter(exchange, chain).block();
        assertEquals(HttpStatus.FORBIDDEN, exchange.getResponse().getStatusCode());
        verify(chain, never()).filter(any());
    }

    @Test
    void blocksNonAdminOnAdminRoutes() {
        GatewayJwtValidator validator = new GatewayJwtValidator(SECRET);
        JwtAuthenticationGlobalFilter filter = new JwtAuthenticationGlobalFilter(validator, new ObjectMapper());
        GatewayFilterChain chain = mock(GatewayFilterChain.class);

        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/orders/admin")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + mintToken("42", "CUSTOMER"))
                        .build()
        );

        filter.filter(exchange, chain).block();
        assertEquals(HttpStatus.FORBIDDEN, exchange.getResponse().getStatusCode());
        verify(chain, never()).filter(any());
    }

    @Test
    void blocksTokenIssuedBeforeLogoutRevocationTimestamp() {
        GatewayJwtValidator validator = new GatewayJwtValidator(SECRET);
        long futureRevokedMs = System.currentTimeMillis() + 60_000;
        ExchangeFunction stubExchange = req -> Mono.just(
                ClientResponse.create(HttpStatus.OK)
                        .header(HttpHeaders.CONTENT_TYPE, "application/json")
                        .body("{\"userId\":42,\"enabled\":true,\"tokensRevokedBeforeMs\":" + futureRevokedMs + "}")
                        .build()
        );
        WebClient.Builder webClientBuilder = WebClient.builder().exchangeFunction(stubExchange);

        JwtAuthenticationGlobalFilter filter = new JwtAuthenticationGlobalFilter(
                validator, new ObjectMapper(), webClientBuilder, "internal-secret");
        GatewayFilterChain chain = mock(GatewayFilterChain.class);

        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/orders/mine")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + mintToken("42", "CUSTOMER"))
                        .build()
        );

        filter.filter(exchange, chain).block();
        assertEquals(HttpStatus.UNAUTHORIZED, exchange.getResponse().getStatusCode());
        verify(chain, never()).filter(any());
    }
}
