package com.agriconnect.farmer.kafka;

import com.agriconnect.contracts.events.EventTopics;
import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.farmer.service.FarmerProfileService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class FarmerEventListener {

    private static final Logger log = LoggerFactory.getLogger(FarmerEventListener.class);
    private final FarmerProfileService farmerService;
    private final ObjectMapper objectMapper;

    public FarmerEventListener(FarmerProfileService farmerService, ObjectMapper objectMapper) {
        this.farmerService = farmerService;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = EventTopics.USER_REGISTERED, groupId = "farmer-service-group")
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
        if (!RoleConstants.FARMER.equalsIgnoreCase(role)) {
            return;
        }
        Long userId = payload.path("userId").asLong();
        String email = payload.path("email").asText("");
        String fullName = payload.path("fullName").asText("Farmer");
        farmerService.ensureFarmerFromEvent(userId, email, fullName);
        log.info("Synced FarmerProfile from {} for userId={}", EventTopics.USER_REGISTERED, userId);
    }
}
