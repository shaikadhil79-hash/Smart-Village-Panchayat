package com.epanchayat.backend.controller;

import com.epanchayat.backend.dto.*;

import com.epanchayat.backend.entity.CertificateApplication;
import com.epanchayat.backend.entity.CertificateDetails;
import com.epanchayat.backend.entity.CertificateDocument;
import com.epanchayat.backend.enums.CertificateStatus;
import com.epanchayat.backend.service.CertificateService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/api/certificates")
public class CertificateController {

    @Autowired
    private CertificateService service;

    // =========================
    // 👤 CITIZEN APIs (WITH FILE UPLOAD)
    // =========================

    // 👶 Apply Birth Certificate
    @PostMapping("/birth")
    public CertificateApplication applyBirth(
            @ModelAttribute BirthCertificateRequest request,
            @RequestParam MultipartFile hospitalReport,
            @RequestParam MultipartFile addressProof
    ) {
        return service.applyBirth(request, hospitalReport, addressProof);
    }

    // 💰 Apply Income Certificate
    @PostMapping("/income")
    public CertificateApplication applyIncome(
            @ModelAttribute IncomeCertificateRequest request,
            @RequestParam MultipartFile incomeProof,
            @RequestParam MultipartFile photo
    ) {
        return service.applyIncome(request, incomeProof, photo);
    }

    // 🧾 Apply Community Certificate
    @PostMapping("/community")
    public CertificateApplication applyCommunity(
            @ModelAttribute CommunityCertificateRequest request,
            @RequestParam MultipartFile photo,
            @RequestParam MultipartFile addressProof,
            @RequestParam MultipartFile communityProof,
            @RequestParam MultipartFile selfDeclaration
    ) {
        return service.applyCommunity(request, photo, addressProof, communityProof, selfDeclaration);
    }

    // =========================
    // 📄 GET APIs
    // =========================

    // Get My Certificates
    @GetMapping("/user/{userId}")
    public List<CertificateApplication> getUserCertificates(@PathVariable Long userId) {
        return service.getByUser(userId);
    }

    // Get Certificate by ID
    @GetMapping("/{id}")
    public CertificateApplication getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @GetMapping("/search")
    public List<CertificateApplication> searchCertificates(
            @RequestParam(required = false) CertificateStatus status,
            @RequestParam(required = false) String certificateType,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) Long officerId) {
        return service.searchApplications(status, certificateType, userId, officerId);
    }

    @GetMapping("/{id}/full")
    public CertificateApplicationDetailResponse getCertificateFullDetails(@PathVariable Long id) {
        return service.getApplicationFullDetails(id);
    }

    @GetMapping("/{id}/details")
    public List<CertificateDetails> getCertificateDetails(@PathVariable Long id) {
        return service.getApplicationDetails(id);
    }

    @GetMapping("/{id}/documents")
    public List<CertificateDocument> getCertificateDocuments(@PathVariable Long id) {
        return service.getApplicationDocuments(id);
    }

    // =========================
    // 🧑‍💼 OFFICER APIs
    // =========================

    @GetMapping("/officer/{officerId}/assigned")
    public List<CertificateApplication> getOfficerAssignedCertificates(
            @PathVariable Long officerId) {
        return service.getAssignedToOfficer(officerId);
    }

    @GetMapping("/officer/{officerId}/pending")
    public List<CertificateApplication> getOfficerPendingCertificates(
            @PathVariable Long officerId) {
        return service.getAssignedToOfficerByStatus(officerId, CertificateStatus.SUBMITTED);
    }

    @GetMapping("/manager/review")
    public List<CertificateApplication> getManagerReviewCertificates(
            @RequestParam(required = false) String certificateType) {
        return service.getForManagerReview(certificateType);
    }

    @PutMapping("/{id}/manager-review")
    public String managerReviewCertificate(@PathVariable Long id,
                                           @RequestParam Long managerId,
                                           @RequestParam(required = false) Long verifierId,
                                           @RequestParam(required = false) String remarks) {
        service.managerReview(id, managerId, verifierId, remarks);
        return "Certificate reviewed and forwarded to verifier successfully";
    }

    @GetMapping("/verifier/{verifierId}/assigned")
    public List<CertificateApplication> getVerifierAssignedCertificates(
            @PathVariable Long verifierId) {
        return service.getAssignedToVerifier(verifierId);
    }

    @GetMapping("/verifier/{verifierId}/pending")
    public List<CertificateApplication> getVerifierPendingCertificates(
            @PathVariable Long verifierId) {
        return service.getAssignedToVerifierByStatus(verifierId, CertificateStatus.IN_REVIEW);
    }

    @GetMapping("/dashboard/counts")
    public CertificateDashboardCountsResponse getDashboardCounts(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) Long officerId) {
        return service.getDashboardCounts(userId, officerId);
    }

    @PutMapping("/{id}/verify")
    public String verifyCertificate(@PathVariable Long id,
                                    @RequestParam Long officerId,
                                    @RequestParam(required = false) String remarks) {
        service.verify(id, officerId, remarks);
        return "Certificate Verified Successfully";
    }

    // =========================
    // 🛡️ ADMIN APIs
    // =========================

    @GetMapping("/admin/review")
    public List<CertificateApplication> getAdminReviewCertificates(
            @RequestParam(required = false) CertificateStatus status,
            @RequestParam(required = false) String certificateType) {
        return service.getForAdminReview(status, certificateType);
    }

    @PutMapping("/{id}/approve")
    public String approveCertificate(@PathVariable Long id,
                                     @RequestParam Long adminId) {
        service.approve(id, adminId);
        return "Certificate Approved Successfully";
    }

    @PutMapping("/{id}/issue")
    public String issueCertificate(@PathVariable Long id,
                                   @RequestParam Long adminId,
                                   @RequestParam(required = false) MultipartFile signedCertificate) {
        service.issue(id, adminId, signedCertificate);
        return "Certificate Issued Successfully";
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> downloadIssuedCertificate(@PathVariable Long id) {
        CertificateDownloadPayload payload = service.downloadIssuedCertificate(id);

        return ResponseEntity.ok()
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_PDF))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(payload.getFileName()).build().toString())
                .body(payload.getContent());
    }

    @PutMapping("/{id}/reject")
    public String rejectCertificate(@PathVariable Long id,
                                    @RequestParam Long adminId,
                                    @RequestParam String reason) {
        service.reject(id, adminId, reason);
        return "Certificate Rejected";
    }

    @PutMapping("/{id}/resubmit")
    public CertificateApplication resubmitCertificate(
            @PathVariable Long id,
            @RequestParam Long userId,
            @RequestParam(required = false) String applicantName,
            @RequestParam(required = false) String aadhaarNumber,
            @RequestParam(required = false) MultipartFile hospitalReport,
            @RequestParam(required = false) MultipartFile addressProof,
            @RequestParam(required = false) MultipartFile incomeProof,
            @RequestParam(required = false) MultipartFile photo,
            @RequestParam(required = false) MultipartFile communityProof,
            @RequestParam(required = false) MultipartFile ageProof,
            @RequestParam(required = false) MultipartFile selfDeclaration) {
        return service.resubmit(id, userId, applicantName, aadhaarNumber,
                hospitalReport, addressProof, incomeProof, photo, communityProof, ageProof, selfDeclaration);
    }
}
