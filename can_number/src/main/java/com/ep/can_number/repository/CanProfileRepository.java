package com.ep.can_number.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ep.can_number.entity.CanProfile;

public interface CanProfileRepository extends JpaRepository<CanProfile, Long> {

    Optional<CanProfile> findByCanNumber(String canNumber);

    Optional<CanProfile> findByAadhaarNumber(String aadhaarNumber);

    Optional<CanProfile> findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    boolean existsByAadhaarNumber(String aadhaarNumber);

    boolean existsByMobileNumber(String mobileNumber);

    boolean existsByEmail(String email);
}
