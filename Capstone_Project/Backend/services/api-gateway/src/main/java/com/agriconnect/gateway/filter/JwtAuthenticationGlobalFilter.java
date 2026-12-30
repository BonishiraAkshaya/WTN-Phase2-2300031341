package com.agriconnect.gateway.filter;

import com.agriconnect.contracts.error.ApiErrorResponse;
import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.gateway.security.GatewayJwtValidator;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Edge security filter: strips spoofed headers, blocks internal endpoints,
 * validates JWT on protected routes, enforces coarse ADMIN route rules,
 * and propagates a correlation ID. Downstream services also validate JWT independently.
 */
@Component
public class JwtAuthenticationGlobalFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationGlobalFilter.class);
    private static final AntPathMatcher PATH_MATCHER = new AntPathMatcher();

    private static final List<String> PUBLIC_PATHS = List.of(
            "/api/auth/register",
            "/api/auth/login",
            "/api/auth/refresh",
            "/actuator/health",
            "/actuator/info",
            "/v3/api-docs/**",
            "/swagger-ui/**",
            "/swagger-ui.html"
    );

    private static final List<String> PUBLIC_GET_PATHS = List.of(
            "/api/farmers/*/public",
            "/api/products",
            "/api/products/*",
            "/api/products/images/*",
            "/api/categories",
            "/api/categories/*",
            "/api/inventory/availability",
            "/api/inventory/product/*"
    );

    private static final List<String> PROTECTED_GET_OVERRIDES = List.of(
            "/api/products/mine",
            "/api/products/admin",
            "/api/inventory/mine",
            "/api/inventory/product/*/movements"
    );

    private final GatewayJwtValidator jwtValidator;
    private final ObjectMapper objectMapper;
    private final WebClient authWebClient;
    private final String internalToken;

    public JwtAuthenticationGlobalFilter(GatewayJwtValidator jwtValidator, ObjectMapper objectMapper) {
        this(jwtValidator, objectMapper, null, "");
    }

    @Autowired
    public JwtAuthenticationGlobalFilter(
            GatewayJwtValidator jwtValidator,
            ObjectMapper objectMapper,
            @Autowired(required = false) WebClient.Builder webClientBuilder,
            @Value("${security.internal.token:}") String internalToken
    ) {
        this.jwtValidator = jwtValidator;
        this.objectMapper = objectMapper;
        this.authWebClient = webClientBuilder != null ? webClientBuilder.baseUrl("http://auth-service").build() : null;
        this.internalToken = internalToken;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        HttpMethod method = request.getMethod();

        String incomingCorrId = request.getHeaders().getFirst(RoleConstants.HEADER_CORRELATION_ID);
        String correlationId = (incomingCorrId == null || incomingCorrId.isBlank())
                ? UUID.randomUUID().toString()
                : incomingCorrId;

        exchange.getResponse().getHeaders().set(RoleConstants.HEADER_CORRELATION_ID, correlationId);

        // Always strip identity/internal headers from external callers
        ServerHttpRequest sanitized = request.mutate()
                .headers(h -> {
                    h.remove("X-User-Id");
                    h.remove("X-User-Email");
                    h.remove("X-User-Role");
                    h.remove(RoleConstants.HEADER_INTERNAL_TOKEN);
                    h.set(RoleConstants.HEADER_CORRELATION_ID, correlationId);
                })
                .build();

        if (HttpMethod.OPTIONS.equals(method)) {
            return chain.filter(exchange.mutate().request(sanitized).build());
        }

        // Never expose service-to-service internal endpoints publicly
        if (PATH_MATCHER.match("/**/internal/**", path) || PATH_MATCHER.match("/api/*/internal", path)) {
            log.warn("Blocked external access to internal path: {} {}", method, path);
            return writeError(exchange, HttpStatus.FORBIDDEN, "Forbidden",
                    "Internal endpoints cannot be accessed via the public gateway.", path, correlationId);
        }

        if (isPublic(method, path)) {
            return chain.filter(exchange.mutate().request(sanitized).build());
        }

        String authHeader = sanitized.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return writeError(exchange, HttpStatus.UNAUTHORIZED, "Unauthorized",
                    "Missing or invalid Authorization Bearer token.", path, correlationId);
        }

        String token = authHeader.substring(7).trim();
        Claims claims;
        try {
            claims = jwtValidator.parseAndValidate(token);
        } catch (JwtException | IllegalArgumentException ex) {
            return writeError(exchange, HttpStatus.UNAUTHORIZED, "Unauthorized",
                    "Invalid or expired JWT token.", path, correlationId);
        }

        String userId = claims.getSubject();
        String email = claims.get("email", String.class);
        String role = claims.get("role", String.class);

        if (PATH_MATCHER.match("/**/admin/**", path) || PATH_MATCHER.match("/api/*/admin", path)) {
            if (!RoleConstants.ADMIN.equalsIgnoreCase(role)) {
                return writeError(exchange, HttpStatus.FORBIDDEN, "Forbidden",
                        "Administrator privileges are required for this endpoint.", path, correlationId);
            }
        }

        ServerHttpRequest authenticated = sanitized.mutate()
                .headers(h -> {
                    if (userId != null) h.set("X-User-Id", userId);
                    if (email != null) h.set("X-User-Email", email);
                    if (role != null) h.set("X-User-Role", role);
                })
                .build();

        if (authWebClient != null && userId != null && internalToken != null && !internalToken.isBlank()) {
            return authWebClient.get()
                    .uri("/api/auth/internal/users/{id}/status", userId)
                    .header(RoleConstants.HEADER_INTERNAL_TOKEN, internalToken)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .flatMap(body -> {
                        boolean enabled = Boolean.TRUE.equals(body.get("enabled"));
                        if (!enabled) {
                            return writeError(exchange, HttpStatus.FORBIDDEN, "Forbidden",
                                    "This account has been disabled.", path, correlationId);
                        }
                        Object revokedObj = body.get("tokensRevokedBeforeMs");
                        long revokedBeforeMs = revokedObj instanceof Number n ? n.longValue() : 0L;
                        if (revokedBeforeMs > 0 && claims.getIssuedAt() != null
                                && claims.getIssuedAt().getTime() < revokedBeforeMs) {
                            return writeError(exchange, HttpStatus.UNAUTHORIZED, "Unauthorized",
                                    "Your session has expired or been signed out. Please sign in again.", path, correlationId);
                        }
                        return chain.filter(exchange.mutate().request(authenticated).build());
                    })
                    .onErrorResume(ex -> {
                        log.warn("Unable to verify account status for userId={}: {}", userId, ex.getMessage());
                        return writeError(exchange, HttpStatus.SERVICE_UNAVAILABLE, "Service Unavailable",
                                "Unable to verify account status.", path, correlationId);
                    });
        }

        return chain.filter(exchange.mutate().request(authenticated).build());
    }

    private boolean isPublic(HttpMethod method, String path) {
        if (PUBLIC_PATHS.stream().anyMatch(p -> PATH_MATCHER.match(p, path))) {
            return true;
        }
        if (HttpMethod.GET.equals(method)) {
            if (PROTECTED_GET_OVERRIDES.stream().anyMatch(p -> PATH_MATCHER.match(p, path))) {
                return false;
            }
            return PUBLIC_GET_PATHS.stream().anyMatch(p -> PATH_MATCHER.match(p, path));
        }
        return false;
    }

    private Mono<Void> writeError(
            ServerWebExchange exchange,
            HttpStatus status,
            String error,
            String message,
            String path,
            String correlationId
    ) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);

        ApiErrorResponse body = ApiErrorResponse.of(status.value(), error, message, path, correlationId);
        byte[] bytes;
        try {
            bytes = objectMapper.writeValueAsBytes(body);
        } catch (JsonProcessingException e) {
            bytes = ("{\"status\":" + status.value() + ",\"message\":\"" + message + "\"}")
                    .getBytes(StandardCharsets.UTF_8);
        }
        DataBuffer buffer = response.bufferFactory().wrap(bytes);
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -100;
    }
}
