package com.agriconnect.farmer.service;

import com.agriconnect.farmer.dto.FarmerVerificationRequest;
import com.agriconnect.farmer.dto.UpdateFarmerProfileRequest;
import com.agriconnect.farmer.entity.FarmerProfile;
import com.agriconnect.farmer.entity.VerificationStatus;
import com.agriconnect.farmer.exception.ApiException;
import com.agriconnect.farmer.repository.FarmerProfileRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FarmerProfileServiceTest {

    @Mock
    private FarmerProfileRepository repository;
    @InjectMocks
    private FarmerProfileService service;

    @Test
    void ensureFarmerFromEventCreatesPendingProfile() {
        when(repository.existsByUserId(5L)).thenReturn(false);
        service.ensureFarmerFromEvent(5L, "raju@farm.com", "Raju");
        verify(repository).saveAndFlush(argThat(p ->
                p.getUserId().equals(5L) && p.getVerificationStatus() == VerificationStatus.PENDING));
    }

    @Test
    void updateMyProfileSavesFarmDetails() {
        FarmerProfile fp = new FarmerProfile();
        fp.setId(3L);
        fp.setUserId(5L);
        fp.setEmail("raju@farm.com");
        fp.setVerificationStatus(VerificationStatus.PENDING);
        when(repository.findByUserId(5L)).thenReturn(Optional.of(fp));
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var res = service.updateMyProfile(5L, "raju@farm.com",
                new UpdateFarmerProfileRequest("Green Valley Farms", "Raju", "9988776655", "Guntur", "AP", "NH-16", "Organic chilies"));
        assertEquals("Green Valley Farms", res.farmName());
        assertEquals("Guntur", res.district());
    }

    @Test
    void adminApproveSetsVerifiedAndClearsReason() {
        FarmerProfile fp = new FarmerProfile();
        fp.setId(3L);
        fp.setVerificationStatus(VerificationStatus.PENDING);
        fp.setRejectionReason("Missing details");
        when(repository.findById(3L)).thenReturn(Optional.of(fp));
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var res = service.updateVerification(3L, new FarmerVerificationRequest("VERIFIED", null), 1L);
        assertEquals("VERIFIED", res.verificationStatus());
        assertNull(res.rejectionReason());
        assertEquals(1L, res.verifiedByAdminId());
        assertNotNull(res.verifiedAt());
    }

    @Test
    void adminRejectRequiresReason() {
        FarmerProfile fp = new FarmerProfile();
        fp.setId(3L);
        fp.setVerificationStatus(VerificationStatus.PENDING);
        when(repository.findById(3L)).thenReturn(Optional.of(fp));

        ApiException ex = assertThrows(ApiException.class, () ->
                service.updateVerification(3L, new FarmerVerificationRequest("REJECTED", " "), 1L));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }
}
