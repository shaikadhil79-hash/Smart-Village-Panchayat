package com.epanchayat.backend.entity;

import java.time.LocalDate;

import com.epanchayat.backend.enums.CertificateStatus;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "certificate_applications")
public class CertificateApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 🔗 User Service Reference
    private Long userId;

    // 📄 Snapshot Data
    private String applicantName;
    private String aadhaarNumber;

    // 📌 Certificate Type
    private String certificateType; // BIRTH / INCOME / COMMUNITY

    // 🌍 Location (from User Service)
    private Long stateId;
    private Long districtId;
    private Long panchayatId;
    private Long villageId;
    private Long wardId;

    // 👮 Workflow
    private Long assignedOfficerId;
    private Long managerReviewedBy;
    private Long approvedBy;
    private String managerReviewRemarks;
    private String verificationRemarks;
    private String rejectionReason;

    @Enumerated(EnumType.STRING)
    private CertificateStatus status;

    // 📅 Tracking
    private LocalDate appliedDate;
    private LocalDate managerReviewedDate;
    private LocalDate verifiedDate;
    private LocalDate approvedDate;

    // 📄 Final Certificate
    private String certificateNumber;
    private String certificateUrl;

    // ===== GETTERS & SETTERS =====

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getApplicantName() {
        return applicantName;
    }

    public void setApplicantName(String applicantName) {
        this.applicantName = applicantName;
    }

    public String getAadhaarNumber() {
        return aadhaarNumber;
    }

    public void setAadhaarNumber(String aadhaarNumber) {
        this.aadhaarNumber = aadhaarNumber;
    }

    public String getCertificateType() {
        return certificateType;
    }

    public void setCertificateType(String certificateType) {
        this.certificateType = certificateType;
    }

    public CertificateStatus getStatus() {
        return status;
    }

    public void setStatus(CertificateStatus status) {
        this.status = status;
    }

    public Long getAssignedOfficerId() {
        return assignedOfficerId;
    }

    public void setAssignedOfficerId(Long assignedOfficerId) {
        this.assignedOfficerId = assignedOfficerId;
    }

    public Long getApprovedBy() {
        return approvedBy;
    }

    public void setApprovedBy(Long approvedBy) {
        this.approvedBy = approvedBy;
    }

    public Long getManagerReviewedBy() {
        return managerReviewedBy;
    }

    public void setManagerReviewedBy(Long managerReviewedBy) {
        this.managerReviewedBy = managerReviewedBy;
    }

    public String getManagerReviewRemarks() {
        return managerReviewRemarks;
    }

    public void setManagerReviewRemarks(String managerReviewRemarks) {
        this.managerReviewRemarks = managerReviewRemarks;
    }

    public String getVerificationRemarks() {
        return verificationRemarks;
    }

    public void setVerificationRemarks(String verificationRemarks) {
        this.verificationRemarks = verificationRemarks;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public LocalDate getAppliedDate() {
        return appliedDate;
    }

    public void setAppliedDate(LocalDate appliedDate) {
        this.appliedDate = appliedDate;
    }

    public LocalDate getVerifiedDate() {
        return verifiedDate;
    }

    public void setVerifiedDate(LocalDate verifiedDate) {
        this.verifiedDate = verifiedDate;
    }

    public LocalDate getManagerReviewedDate() {
        return managerReviewedDate;
    }

    public void setManagerReviewedDate(LocalDate managerReviewedDate) {
        this.managerReviewedDate = managerReviewedDate;
    }

    public LocalDate getApprovedDate() {
        return approvedDate;
    }

    public void setApprovedDate(LocalDate approvedDate) {
        this.approvedDate = approvedDate;
    }

    public String getCertificateNumber() {
        return certificateNumber;
    }

    public void setCertificateNumber(String certificateNumber) {
        this.certificateNumber = certificateNumber;
    }

    public String getCertificateUrl() {
        return certificateUrl;
    }

    public void setCertificateUrl(String certificateUrl) {
        this.certificateUrl = certificateUrl;
    }

    public Long getStateId() {
        return stateId;
    }

    public void setStateId(Long stateId) {
        this.stateId = stateId;
    }

    public Long getDistrictId() {
        return districtId;
    }

    public void setDistrictId(Long districtId) {
        this.districtId = districtId;
    }

    public Long getPanchayatId() {
        return panchayatId;
    }

    public void setPanchayatId(Long panchayatId) {
        this.panchayatId = panchayatId;
    }

    public Long getVillageId() {
        return villageId;
    }

    public void setVillageId(Long villageId) {
        this.villageId = villageId;
    }

    public Long getWardId() {
        return wardId;
    }

    public void setWardId(Long wardId) {
        this.wardId = wardId;
    }
}
