package com.agriconnect.contracts.events;

/**
 * Emitted by AuthService when a new Customer or Farmer account is created.
 */
public record UserRegisteredEvent(
        Long userId,
        String email,
        String role,
        String fullName
) {
}
