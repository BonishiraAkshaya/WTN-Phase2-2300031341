package com.agriconnect.user.service;

import com.agriconnect.user.dto.*;
import com.agriconnect.user.entity.Address;
import com.agriconnect.user.entity.CustomerProfile;
import com.agriconnect.user.exception.ApiException;
import com.agriconnect.user.repository.AddressRepository;
import com.agriconnect.user.repository.CustomerProfileRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserProfileService {

    private final CustomerProfileRepository profileRepository;
    private final AddressRepository addressRepository;

    public UserProfileService(CustomerProfileRepository profileRepository, AddressRepository addressRepository) {
        this.profileRepository = profileRepository;
        this.addressRepository = addressRepository;
    }

    public void ensureProfileFromEvent(Long userId, String email, String fullName) {
        if (profileRepository.existsByUserId(userId)) {
            return;
        }
        CustomerProfile profile = new CustomerProfile();
        profile.setUserId(userId);
        profile.setEmail(email);
        profile.setFullName(fullName);
        try {
            profileRepository.saveAndFlush(profile);
        } catch (DataIntegrityViolationException ignored) {
            // Concurrent request already created the profile for this userId
        }
    }

    public ProfileResponse getOrCreateProfile(Long userId, String email, String fullName) {
        CustomerProfile profile = profileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    CustomerProfile created = new CustomerProfile();
                    created.setUserId(userId);
                    created.setEmail(email != null ? email : "");
                    created.setFullName(fullName != null && !fullName.isBlank() ? fullName : "Customer");
                    try {
                        return profileRepository.saveAndFlush(created);
                    } catch (DataIntegrityViolationException ex) {
                        return profileRepository.findByUserId(userId)
                                .orElseThrow(() -> ex);
                    }
                });
        return toProfileResponse(profile);
    }

    @Transactional
    public ProfileResponse updateProfile(Long userId, String email, UpdateProfileRequest request) {
        CustomerProfile profile = profileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    CustomerProfile created = new CustomerProfile();
                    created.setUserId(userId);
                    created.setEmail(email != null ? email : "");
                    return created;
                });
        profile.setFullName(request.fullName().trim());
        profile.setPhone(request.phone() == null ? null : request.phone().trim());
        profile.setPreferredCategories(request.preferredCategories() == null ? null : request.preferredCategories().trim());
        return toProfileResponse(profileRepository.save(profile));
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfileByUserId(Long userId) {
        CustomerProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User profile not found."));
        return toProfileResponse(profile);
    }

    @Transactional(readOnly = true)
    public List<ProfileResponse> listAllProfiles() {
        return profileRepository.findAll().stream().map(this::toProfileResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<AddressResponse> listAddresses(Long userId) {
        return addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId)
                .stream().map(this::toAddressResponse).toList();
    }

    @Transactional
    public AddressResponse createAddress(Long userId, AddressRequest req) {
        if (req.isDefault()) {
            clearDefaultFlag(userId);
        }
        Address addr = new Address();
        addr.setUserId(userId);
        applyAddressFields(addr, req);
        return toAddressResponse(addressRepository.save(addr));
    }

    @Transactional
    public AddressResponse updateAddress(Long userId, Long addressId, AddressRequest req) {
        Address addr = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Address not found."));
        if (req.isDefault()) {
            clearDefaultFlag(userId);
        }
        applyAddressFields(addr, req);
        return toAddressResponse(addressRepository.save(addr));
    }

    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        Address addr = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Address not found."));
        addressRepository.delete(addr);
    }

    private void clearDefaultFlag(Long userId) {
        List<Address> existing = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);
        for (Address a : existing) {
            if (a.isDefault()) {
                a.setDefault(false);
                addressRepository.save(a);
            }
        }
    }

    private void applyAddressFields(Address addr, AddressRequest req) {
        addr.setLabel(req.label().trim());
        addr.setRecipientName(req.recipientName().trim());
        addr.setPhone(req.phone().trim());
        addr.setLine1(req.line1().trim());
        addr.setLine2(req.line2() == null ? null : req.line2().trim());
        addr.setCity(req.city().trim());
        addr.setState(req.state().trim());
        addr.setPostalCode(req.postalCode().trim());
        addr.setDefault(req.isDefault());
    }

    private ProfileResponse toProfileResponse(CustomerProfile p) {
        return new ProfileResponse(p.getId(), p.getUserId(), p.getEmail(), p.getFullName(),
                p.getPhone(), p.getPreferredCategories(), p.getCreatedAt(), p.getUpdatedAt());
    }

    private AddressResponse toAddressResponse(Address a) {
        return new AddressResponse(a.getId(), a.getUserId(), a.getLabel(), a.getRecipientName(),
                a.getPhone(), a.getLine1(), a.getLine2(), a.getCity(), a.getState(),
                a.getPostalCode(), a.isDefault(), a.getCreatedAt());
    }
}
