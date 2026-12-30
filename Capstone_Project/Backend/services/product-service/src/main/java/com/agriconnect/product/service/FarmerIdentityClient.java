package com.agriconnect.product.service;

import com.agriconnect.contracts.security.RoleConstants;
import com.agriconnect.product.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

@Component
public class FarmerIdentityClient {

    public record FarmerIdentity(Long id, Long userId, String farmName, String verificationStatus) {}

    private final RestClient restClient;
    private final String internalToken;

    public FarmerIdentityClient(
            RestClient.Builder builder,
            @Value("${services.farmer-url:http://farmer-service}") String farmerUrl,
            @Value("${security.internal.token}") String internalToken
    ) {
        this.restClient = builder.baseUrl(farmerUrl).build();
        this.internalToken = internalToken;
    }

    public FarmerIdentity getByUserId(Long userId) {
        try {
            FarmerIdentity body = restClient.get()
                    .uri("/api/farmers/internal/by-user/{userId}", userId)
                    .header(RoleConstants.HEADER_INTERNAL_TOKEN, internalToken)
                    .retrieve()
                    .body(FarmerIdentity.class);
            if (body == null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Farmer profile not found. Complete your farm profile first.");
            }
            return body;
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Farmer profile not found. Complete your farm profile before listing products.");
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Unable to verify farmer profile right now.");
        }
    }
}
