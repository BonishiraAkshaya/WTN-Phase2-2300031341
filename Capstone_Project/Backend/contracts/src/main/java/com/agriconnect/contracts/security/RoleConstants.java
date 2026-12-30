package com.agriconnect.contracts.security;

/**
 * Shared role names and HTTP header constants across microservices.
 */
public final class RoleConstants {

    public static final String ADMIN = "ADMIN";
    public static final String FARMER = "FARMER";
    public static final String CUSTOMER = "CUSTOMER";

    public static final String ROLE_ADMIN = "ROLE_ADMIN";
    public static final String ROLE_FARMER = "ROLE_FARMER";
    public static final String ROLE_CUSTOMER = "ROLE_CUSTOMER";

    public static final String HEADER_IDEMPOTENCY_KEY = "Idempotency-Key";
    public static final String HEADER_INTERNAL_TOKEN = "X-Internal-Token";
    public static final String HEADER_CORRELATION_ID = "X-Correlation-Id";

    private RoleConstants() {
    }
}
