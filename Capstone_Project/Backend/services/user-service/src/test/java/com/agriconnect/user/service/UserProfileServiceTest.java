package com.agriconnect.user.service;

import com.agriconnect.user.dto.AddressRequest;
import com.agriconnect.user.dto.UpdateProfileRequest;
import com.agriconnect.user.entity.Address;
import com.agriconnect.user.entity.CustomerProfile;
import com.agriconnect.user.exception.ApiException;
import com.agriconnect.user.repository.AddressRepository;
import com.agriconnect.user.repository.CustomerProfileRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserProfileServiceTest {

    @Mock
    private CustomerProfileRepository profileRepository;
    @Mock
    private AddressRepository addressRepository;
    @InjectMocks
    private UserProfileService service;

    @Test
    void ensureProfileFromEventIsIdempotent() {
        when(profileRepository.existsByUserId(1L)).thenReturn(true);
        service.ensureProfileFromEvent(1L, "a@example.com", "Asha");
        verify(profileRepository, never()).save(any());
    }

    @Test
    void updateProfileCreatesOrUpdatesFields() {
        CustomerProfile existing = new CustomerProfile();
        existing.setId(5L);
        existing.setUserId(2L);
        existing.setEmail("buyer@example.com");
        when(profileRepository.findByUserId(2L)).thenReturn(Optional.of(existing));
        when(profileRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var res = service.updateProfile(2L, "buyer@example.com",
                new UpdateProfileRequest("Priya Rao", "9876543210", "Vegetables, Grains"));
        assertEquals("Priya Rao", res.fullName());
        assertEquals("9876543210", res.phone());
    }

    @Test
    void updateAddressRejectsNonOwner() {
        when(addressRepository.findByIdAndUserId(99L, 2L)).thenReturn(Optional.empty());
        ApiException ex = assertThrows(ApiException.class, () ->
                service.updateAddress(2L, 99L, new AddressRequest(
                        "Home", "Priya", "9999999999", "Line 1", null, "Hyderabad", "TS", "500001", true)));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void createDefaultAddressClearsPreviousDefault() {
        Address prev = new Address();
        prev.setDefault(true);
        when(addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(2L)).thenReturn(List.of(prev));
        when(addressRepository.save(any(Address.class))).thenAnswer(inv -> inv.getArgument(0));

        var created = service.createAddress(2L, new AddressRequest(
                "Home", "Priya", "9999999999", "Line 1", null, "Hyderabad", "TS", "500001", true));
        assertFalse(prev.isDefault());
        assertTrue(created.isDefault());
    }
}
