package com.agriconnect.user.kafka;

import com.agriconnect.contracts.events.EventTopics;
import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.user.service.UserProfileService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class UserEventListener {

    private static final Logger log = LoggerFactory.getLogger(UserEventListener.class);
    private final UserProfileService profileService;
    private final ObjectMapper objectMapper;

    public UserEventListener(UserProfileService profileService, ObjectMapper objectMapper) {
        this.profileService = profileService;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = EventTopics.USER_REGISTERED, groupId = "user-service-group")
    public void onUserRegistered(String message) {
        JsonNode root;
        try {
            root = objectMapper.readTree(message);
        } catch (JsonProcessingException ex) {
            log.error("Malformed {} event JSON: {}", EventTopics.USER_REGISTERED, ex.getMessage());
            return;
        }
        JsonNode payload = root.path("payload");
        String role = payload.path("role").asText("");
        if (!RoleConstants.CUSTOMER.equalsIgnoreCase(role)) {
            return;
        }
        Long userId = payload.path("userId").asLong();
        String email = payload.path("email").asText("");
        String fullName = payload.path("fullName").asText("Customer");
        profileService.ensureProfileFromEvent(userId, email, fullName);
        log.info("Synced CustomerProfile from {} for userId={}", EventTopics.USER_REGISTERED, userId);
    }
}
