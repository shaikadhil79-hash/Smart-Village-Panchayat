package com.epanchayat.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.epanchayat.backend.entity.CertificateDetails;

@Repository
public interface CertificateDetailsRepository 
        extends JpaRepository<CertificateDetails, Long> {

    // 🔍 Get all details for one application
    List<CertificateDetails> findByApplicationId(Long applicationId);
}