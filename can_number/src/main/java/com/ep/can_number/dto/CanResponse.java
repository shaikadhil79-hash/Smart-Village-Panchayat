package com.ep.can_number.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class CanResponse {

    private Long id;
    private String canNumber;
    private Long userId;
    private String documentType1;
    private String documentType2;
    private String aadhaarNumberMasked;
    private String secondaryDocumentNumber;
    private String applicantName;
    private String applicantInitial;
    private String gender;
    private String maritalStatus;
    private LocalDate dateOfBirth;
    private String relationship;
    private String fatherOrGuardianName;
    private String motherName;
    private String religion;
    private String community;
    private String occupation;
    private String educationQualification;
    private String currentState;
    private String currentDistrict;
    private String currentTaluk;
    private String currentRevenueVillage;
    private String currentAdminUnit;
    private String currentWardArea;
    private String currentStreetName;
    private String currentLocality;
    private String currentBlockName;
    private String currentBuildingNumber;
    private String currentPinCode;
    private Boolean permanentAddressSameAsCurrent;
    private String permanentState;
    private String permanentDistrict;
    private String permanentTaluk;
    private String permanentRevenueVillage;
    private String permanentAdminUnit;
    private String permanentWardArea;
    private String permanentStreetName;
    private String permanentLocality;
    private String permanentBlockName;
    private String permanentBuildingNumber;
    private String permanentPinCode;
    private String phoneNumber;
    private String mobileNumber;
    private String email;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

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
    public String getAadhaarNumberMasked() { return aadhaarNumberMasked; }
    public void setAadhaarNumberMasked(String aadhaarNumberMasked) { this.aadhaarNumberMasked = aadhaarNumberMasked; }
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
