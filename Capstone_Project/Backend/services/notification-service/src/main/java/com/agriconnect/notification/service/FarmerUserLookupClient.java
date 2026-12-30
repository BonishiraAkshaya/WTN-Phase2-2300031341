package com.agriconnect.notification.service;

import com.agriconnect.contracts.security.RoleConstants;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Optional;

@Component
public class FarmerUserLookupClient {

    public record FarmerRecord(Long id, Long userId, String farmName) {}

    private final RestClient restClient;
    private final String internalToken;

    public FarmerUserLookupClient(
            RestClient.Builder builder,
            @Value("${services.farmer-url:http://farmer-service}") String farmerUrl,
            @Value("${security.internal.token}") String internalToken
    ) {
        this.restClient = builder.baseUrl(farmerUrl).build();
        this.internalToken = internalToken;
    }

    public Optional<Long> resolveUserIdForFarmer(Long farmerId) {
        try {
            FarmerRecord rec = restClient.get()
                    .uri("/api/farmers/internal/{farmerId}", farmerId)
                    .header(RoleConstants.HEADER_INTERNAL_TOKEN, internalToken)
                    .retrieve()
                    .body(FarmerRecord.class);
            return rec != null ? Optional.ofNullable(rec.userId()) : Optional.empty();
        } catch (Exception ex) {
            return Optional.empty();
        }
    }
}
