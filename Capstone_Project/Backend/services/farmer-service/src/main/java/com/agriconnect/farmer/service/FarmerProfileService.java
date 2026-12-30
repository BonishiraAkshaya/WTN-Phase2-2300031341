package com.agriconnect.farmer.service;

import com.agriconnect.farmer.dto.*;
import com.agriconnect.farmer.entity.FarmerProfile;
import com.agriconnect.farmer.entity.VerificationStatus;
import com.agriconnect.farmer.exception.ApiException;
import com.agriconnect.farmer.repository.FarmerProfileRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class FarmerProfileService {

    private final FarmerProfileRepository repository;

    public FarmerProfileService(FarmerProfileRepository repository) {
        this.repository = repository;
    }

    public void ensureFarmerFromEvent(Long userId, String email, String ownerName) {
        if (repository.existsByUserId(userId)) {
            return;
        }
        FarmerProfile profile = new FarmerProfile();
        profile.setUserId(userId);
        profile.setEmail(email);
        profile.setOwnerName(ownerName);
        profile.setFarmName(ownerName + "'s Farm");
        profile.setVerificationStatus(VerificationStatus.PENDING);
        try {
            repository.saveAndFlush(profile);
        } catch (DataIntegrityViolationException ignored) {
            // Concurrent request already created the profile for this userId
        }
    }

    public FarmerProfileResponse getOrCreateMyProfile(Long userId, String email, String ownerName) {
        FarmerProfile profile = repository.findByUserId(userId)
                .orElseGet(() -> {
                    FarmerProfile created = new FarmerProfile();
                    created.setUserId(userId);
                    created.setEmail(email != null ? email : "");
                    String safeName = (ownerName != null && !ownerName.isBlank()) ? ownerName : "Farmer";
                    created.setOwnerName(safeName);
                    created.setFarmName(safeName + "'s Farm");
                    created.setVerificationStatus(VerificationStatus.PENDING);
                    try {
                        return repository.saveAndFlush(created);
                    } catch (DataIntegrityViolationException ex) {
                        return repository.findByUserId(userId)
                                .orElseThrow(() -> ex);
                    }
                });
        return toResponse(profile);
    }

    @Transactional
    public FarmerProfileResponse updateMyProfile(Long userId, String email, UpdateFarmerProfileRequest req) {
        FarmerProfile profile = repository.findByUserId(userId)
                .orElseGet(() -> {
                    FarmerProfile created = new FarmerProfile();
                    created.setUserId(userId);
                    created.setEmail(email != null ? email : "");
                    created.setVerificationStatus(VerificationStatus.PENDING);
                    return created;
                });

        profile.setFarmName(req.farmName().trim());
        profile.setOwnerName(req.ownerName().trim());
        profile.setPhone(req.phone() == null ? null : req.phone().trim());
        profile.setDistrict(req.district().trim());
        profile.setState(req.state().trim());
        profile.setAddress(req.address() == null ? null : req.address().trim());
        profile.setBio(req.bio() == null ? null : req.bio().trim());
        return toResponse(repository.save(profile));
    }

    @Transactional(readOnly = true)
    public PublicFarmerResponse getPublicProfile(Long farmerId) {
        FarmerProfile p = repository.findById(farmerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Farmer profile not found."));
        return new PublicFarmerResponse(
                p.getId(), p.getFarmName(), p.getOwnerName(), p.getDistrict(),
                p.getState(), p.getBio(), p.getVerificationStatus().name());
    }

    @Transactional(readOnly = true)
    public FarmerProfileResponse getByUserId(Long userId) {
        FarmerProfile p = repository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Farmer profile not found for user."));
        return toResponse(p);
    }

    @Transactional(readOnly = true)
    public FarmerProfileResponse getByFarmerId(Long farmerId) {
        FarmerProfile p = repository.findById(farmerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Farmer profile not found."));
        return toResponse(p);
    }

    @Transactional(readOnly = true)
    public List<FarmerProfileResponse> listForAdmin(String statusFilter) {
        if (statusFilter != null && !statusFilter.isBlank()) {
            VerificationStatus parsed = parseStatus(statusFilter);
            return repository.findByVerificationStatusOrderByCreatedAtDesc(parsed)
                    .stream().map(this::toResponse).toList();
        }
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public FarmerProfileResponse updateVerification(Long farmerId, FarmerVerificationRequest req, Long adminUserId) {
        FarmerProfile profile = repository.findById(farmerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Farmer profile not found."));
        VerificationStatus newStatus = parseStatus(req.status());
        if (newStatus == VerificationStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot transition back to PENDING. Use VERIFIED, REJECTED, or SUSPENDED.");
        }
        if ((newStatus == VerificationStatus.REJECTED || newStatus == VerificationStatus.SUSPENDED)
                && (req.reason() == null || req.reason().isBlank())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A reason is required when rejecting or suspending a farmer.");
        }

        profile.setVerificationStatus(newStatus);
        profile.setRejectionReason(newStatus == VerificationStatus.VERIFIED ? null : req.reason().trim());
        profile.setVerifiedByAdminId(adminUserId);
        profile.setVerifiedAt(Instant.now());
        return toResponse(repository.save(profile));
    }

    private VerificationStatus parseStatus(String raw) {
        try {
            return VerificationStatus.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid verification status. Use PENDING, VERIFIED, REJECTED, or SUSPENDED.");
        }
    }

    private FarmerProfileResponse toResponse(FarmerProfile p) {
        return new FarmerProfileResponse(
                p.getId(), p.getUserId(), p.getEmail(), p.getFarmName(), p.getOwnerName(),
                p.getPhone(), p.getDistrict(), p.getState(), p.getAddress(), p.getBio(),
                p.getVerificationStatus().name(), p.getRejectionReason(),
                p.getVerifiedByAdminId(), p.getVerifiedAt(), p.getCreatedAt(), p.getUpdatedAt());
    }
}
