package com.agriconnect.farmer.repository;

import com.agriconnect.farmer.entity.FarmerProfile;
import com.agriconnect.farmer.entity.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FarmerProfileRepository extends JpaRepository<FarmerProfile, Long> {
    Optional<FarmerProfile> findByUserId(Long userId);
    boolean existsByUserId(Long userId);
    List<FarmerProfile> findByVerificationStatusOrderByCreatedAtDesc(VerificationStatus status);
}
