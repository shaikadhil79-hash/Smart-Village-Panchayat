package com.epanchayat.backend.service;

import com.epanchayat.backend.dto.*;
import com.epanchayat.backend.entity.CertificateApplication;
import com.epanchayat.backend.entity.CertificateDetails;
import com.epanchayat.backend.entity.CertificateDocument;
import com.epanchayat.backend.enums.CertificateStatus;

import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CertificateService {

    // =========================
    // APPLY WITH FILE UPLOAD
    // =========================

    CertificateApplication applyBirth(
            BirthCertificateRequest request,
            MultipartFile hospitalReport,
            MultipartFile addressProof
    );

    CertificateApplication applyIncome(
            IncomeCertificateRequest request,
            MultipartFile incomeProof,
            MultipartFile photo
    );

    CertificateApplication applyCommunity(
            CommunityCertificateRequest request,
            MultipartFile photo,
            MultipartFile addressProof,
            MultipartFile communityProof,
            MultipartFile selfDeclaration
    );

    // =========================
    // GET
    // =========================

    CertificateApplication getById(Long id);

    List<CertificateApplication> getByUser(Long userId);

    List<CertificateApplication> searchApplications(
            CertificateStatus status, String certificateType, Long userId, Long officerId);

    List<CertificateApplication> getAssignedToOfficer(Long officerId);

    List<CertificateApplication> getAssignedToOfficerByStatus(
            Long officerId, CertificateStatus status);

    List<CertificateApplication> getForManagerReview(String certificateType);

    List<CertificateApplication> getAssignedToVerifier(Long verifierId);

    List<CertificateApplication> getAssignedToVerifierByStatus(
            Long verifierId, CertificateStatus status);

    List<CertificateApplication> getForAdminReview(
            CertificateStatus status, String certificateType);

    List<CertificateDetails> getApplicationDetails(Long id);

    List<CertificateDocument> getApplicationDocuments(Long id);

    CertificateApplicationDetailResponse getApplicationFullDetails(Long id);
    CertificateDownloadPayload downloadIssuedCertificate(Long id);

    CertificateDashboardCountsResponse getDashboardCounts(Long userId, Long officerId);

    // =========================
    // WORKFLOW
    // =========================

    void verify(Long id, Long officerId, String remarks);

    void managerReview(Long id, Long managerId, Long verifierId, String remarks);

    void approve(Long id, Long adminId);

    void issue(Long id, Long adminId, MultipartFile signedCertificate);

    void reject(Long id, Long adminId, String reason);

    CertificateApplication resubmit(Long id,
                                    Long userId,
                                    String applicantName,
                                    String aadhaarNumber,
                                    MultipartFile hospitalReport,
                                    MultipartFile addressProof,
                                    MultipartFile incomeProof,
                                    MultipartFile photo,
                                    MultipartFile communityProof,
                                    MultipartFile ageProof,
                                    MultipartFile selfDeclaration);
}
