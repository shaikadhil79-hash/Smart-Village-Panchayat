package com.epanchayat.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.epanchayat.backend.entity.CertificateApplication;
import com.epanchayat.backend.enums.CertificateStatus;

@Repository
public interface CertificateApplicationRepository 
        extends JpaRepository<CertificateApplication, Long> {

    // 🔍 Get all applications by user
    List<CertificateApplication> findByUserId(Long userId);

    // 🔍 Get by status
    List<CertificateApplication> findByStatus(CertificateStatus status);

    // 🔍 Officer - applications in a ward
    List<CertificateApplication> findByWardId(Long wardId);

    List<CertificateApplication> findByAssignedOfficerId(Long assignedOfficerId);

    List<CertificateApplication> findByAssignedOfficerIdAndStatus(
            Long assignedOfficerId, CertificateStatus status);

    // 🔍 Admin - filter by type
    List<CertificateApplication> findByCertificateType(String certificateType);

    List<CertificateApplication> findByStatusAndCertificateType(
            CertificateStatus status, String certificateType);

    // 🔍 Combined filters
    List<CertificateApplication> findByUserIdAndStatus(Long userId, CertificateStatus status);

    List<CertificateApplication> findByStatusAndAssignedOfficerId(
            CertificateStatus status, Long assignedOfficerId);

    List<CertificateApplication> findByStatusAndUserId(
            CertificateStatus status, Long userId);

    long countByStatus(CertificateStatus status);

    long countByAssignedOfficerId(Long assignedOfficerId);

    long countByAssignedOfficerIdAndStatus(Long assignedOfficerId, CertificateStatus status);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, CertificateStatus status);

    List<CertificateApplication> findTop5ByOrderByAppliedDateDescIdDesc();

}
