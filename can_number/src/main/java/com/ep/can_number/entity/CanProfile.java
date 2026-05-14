package com.ep.can_number.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "can_profiles")
public class CanProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, length = 24)
    private String canNumber;

    @Column(nullable = false, unique = true)
    private Long userId;

    @Column(nullable = false)
    private String documentType1;

    private String documentType2;

    @Column(nullable = false, unique = true, length = 32)
    private String aadhaarNumber;

    private String secondaryDocumentNumber;
    @Column(nullable = false)
    private String applicantName;
    private String applicantInitial;
    @Column(nullable = false)
    private String gender;
    @Column(nullable = false)
    private String maritalStatus;
    @Column(nullable = false)
    private LocalDate dateOfBirth;
    @Column(nullable = false)
    private String relationship;
    @Column(nullable = false)
    private String fatherOrGuardianName;
    @Column(nullable = false)
    private String motherName;
    @Column(nullable = false)
    private String religion;
    @Column(nullable = false)
    private String community;
    @Column(nullable = false)
    private String occupation;
    private String educationQualification;
    @Column(nullable = false)
    private String currentState;
    @Column(nullable = false)
    private String currentDistrict;
    private String currentTaluk;
    @Column(nullable = false)
    private String currentRevenueVillage;
    private String currentAdminUnit;
    private String currentWardArea;
    @Column(nullable = false)
    private String currentStreetName;
    @Column(nullable = false)
    private String currentLocality;
    private String currentBlockName;
    @Column(nullable = false)
    private String currentBuildingNumber;
    @Column(nullable = false, length = 10)
    private String currentPinCode;
    @Column(nullable = false)
    private Boolean permanentAddressSameAsCurrent = Boolean.FALSE;
    @Column(nullable = false)
    private String permanentState;
    @Column(nullable = false)
    private String permanentDistrict;
    private String permanentTaluk;
    @Column(nullable = false)
    private String permanentRevenueVillage;
    private String permanentAdminUnit;
    private String permanentWardArea;
    @Column(nullable = false)
    private String permanentStreetName;
    @Column(nullable = false)
    private String permanentLocality;
    private String permanentBlockName;
    @Column(nullable = false)
    private String permanentBuildingNumber;
    @Column(nullable = false, length = 10)
    private String permanentPinCode;
    private String phoneNumber;
    @Column(nullable = false, unique = true, length = 15)
    private String mobileNumber;
    @Column(unique = true, length = 255)
    private String email;
    @Column(nullable = false)
    private LocalDateTime createdAt;
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCanNumber() { return canNumber; }
    public void setCanNumber(String canNumber) { this.canNumber = canNumber; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getDocumentType1() { return documentType1; }
    public void setDocumentType1(String documentType1) { this.documentType1 = documentType1; }
    public String getDocumentType2() { return documentType2; }
    public void setDocumentType2(String documentType2) { this.documentType2 = documentType2; }
    public String getAadhaarNumber() { return aadhaarNumber; }
    public void setAadhaarNumber(String aadhaarNumber) { this.aadhaarNumber = aadhaarNumber; }
    public String getSecondaryDocumentNumber() { return secondaryDocumentNumber; }
    public void setSecondaryDocumentNumber(String secondaryDocumentNumber) { this.secondaryDocumentNumber = secondaryDocumentNumber; }
    public String getApplicantName() { return applicantName; }
    public void setApplicantName(String applicantName) { this.applicantName = applicantName; }
    public String getApplicantInitial() { return applicantInitial; }
    public void setApplicantInitial(String applicantInitial) { this.applicantInitial = applicantInitial; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getMaritalStatus() { return maritalStatus; }
    public void setMaritalStatus(String maritalStatus) { this.maritalStatus = maritalStatus; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
    public String getRelationship() { return relationship; }
    public void setRelationship(String relationship) { this.relationship = relationship; }
    public String getFatherOrGuardianName() { return fatherOrGuardianName; }
    public void setFatherOrGuardianName(String fatherOrGuardianName) { this.fatherOrGuardianName = fatherOrGuardianName; }
    public String getMotherName() { return motherName; }
    public void setMotherName(String motherName) { this.motherName = motherName; }
    public String getReligion() { return religion; }
    public void setReligion(String religion) { this.religion = religion; }
    public String getCommunity() { return community; }
    public void setCommunity(String community) { this.community = community; }
    public String getOccupation() { return occupation; }
    public void setOccupation(String occupation) { this.occupation = occupation; }
    public String getEducationQualification() { return educationQualification; }
    public void setEducationQualification(String educationQualification) { this.educationQualification = educationQualification; }
    public String getCurrentState() { return currentState; }
    public void setCurrentState(String currentState) { this.currentState = currentState; }
    public String getCurrentDistrict() { return currentDistrict; }
    public void setCurrentDistrict(String currentDistrict) { this.currentDistrict = currentDistrict; }
    public String getCurrentTaluk() { return currentTaluk; }
    public void setCurrentTaluk(String currentTaluk) { this.currentTaluk = currentTaluk; }
    public String getCurrentRevenueVillage() { return currentRevenueVillage; }
    public void setCurrentRevenueVillage(String currentRevenueVillage) { this.currentRevenueVillage = currentRevenueVillage; }
    public String getCurrentAdminUnit() { return currentAdminUnit; }
    public void setCurrentAdminUnit(String currentAdminUnit) { this.currentAdminUnit = currentAdminUnit; }
    public String getCurrentWardArea() { return currentWardArea; }
    public void setCurrentWardArea(String currentWardArea) { this.currentWardArea = currentWardArea; }
    public String getCurrentStreetName() { return currentStreetName; }
    public void setCurrentStreetName(String currentStreetName) { this.currentStreetName = currentStreetName; }
    public String getCurrentLocality() { return currentLocality; }
    public void setCurrentLocality(String currentLocality) { this.currentLocality = currentLocality; }
    public String getCurrentBlockName() { return currentBlockName; }
    public void setCurrentBlockName(String currentBlockName) { this.currentBlockName = currentBlockName; }
    public String getCurrentBuildingNumber() { return currentBuildingNumber; }
    public void setCurrentBuildingNumber(String currentBuildingNumber) { this.currentBuildingNumber = currentBuildingNumber; }
    public String getCurrentPinCode() { return currentPinCode; }
    public void setCurrentPinCode(String currentPinCode) { this.currentPinCode = currentPinCode; }
    public Boolean getPermanentAddressSameAsCurrent() { return permanentAddressSameAsCurrent; }
    public void setPermanentAddressSameAsCurrent(Boolean permanentAddressSameAsCurrent) { this.permanentAddressSameAsCurrent = permanentAddressSameAsCurrent; }
    public String getPermanentState() { return permanentState; }
    public void setPermanentState(String permanentState) { this.permanentState = permanentState; }
    public String getPermanentDistrict() { return permanentDistrict; }
    public void setPermanentDistrict(String permanentDistrict) { this.permanentDistrict = permanentDistrict; }
    public String getPermanentTaluk() { return permanentTaluk; }
    public void setPermanentTaluk(String permanentTaluk) { this.permanentTaluk = permanentTaluk; }
    public String getPermanentRevenueVillage() { return permanentRevenueVillage; }
    public void setPermanentRevenueVillage(String permanentRevenueVillage) { this.permanentRevenueVillage = permanentRevenueVillage; }
    public String getPermanentAdminUnit() { return permanentAdminUnit; }
    public void setPermanentAdminUnit(String permanentAdminUnit) { this.permanentAdminUnit = permanentAdminUnit; }
    public String getPermanentWardArea() { return permanentWardArea; }
    public void setPermanentWardArea(String permanentWardArea) { this.permanentWardArea = permanentWardArea; }
    public String getPermanentStreetName() { return permanentStreetName; }
    public void setPermanentStreetName(String permanentStreetName) { this.permanentStreetName = permanentStreetName; }
    public String getPermanentLocality() { return permanentLocality; }
    public void setPermanentLocality(String permanentLocality) { this.permanentLocality = permanentLocality; }
    public String getPermanentBlockName() { return permanentBlockName; }
    public void setPermanentBlockName(String permanentBlockName) { this.permanentBlockName = permanentBlockName; }
    public String getPermanentBuildingNumber() { return permanentBuildingNumber; }
    public void setPermanentBuildingNumber(String permanentBuildingNumber) { this.permanentBuildingNumber = permanentBuildingNumber; }
    public String getPermanentPinCode() { return permanentPinCode; }
    public void setPermanentPinCode(String permanentPinCode) { this.permanentPinCode = permanentPinCode; }
    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
