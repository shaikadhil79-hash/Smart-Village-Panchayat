package com.epanchayat.backend.dto;

public class IncomeCertificateRequest extends CertificateBaseRequest {

    private String appellation;
    private String gender;
    private String relationship;
    private String fatherOrGuardianName;
    private String motherName;
    private String religion;
    private String community;
    private String occupation;
    private String dateOfBirth;
    private String maritalStatus;
    private String currentState;
    private String currentDistrict;
    private String currentTaluk;
    private String currentRevenueVillage;
    private String currentStreetName;
    private String currentBuildingNumber;
    private String currentPinCode;
    private String permanentAddressSameAsCurrent;
    private String permanentState;
    private String permanentDistrict;
    private String permanentTaluk;
    private String permanentRevenueVillage;
    private String permanentStreetName;
    private String permanentBuildingNumber;
    private String permanentPinCode;
    private String phoneNumber;
    private String mobileNumber;
    private String email;
    private Integer totalFamilyMembers;
    private String familyMembersJson;
    private String sourceOfIncome;
    private String otherIncomeSource;
    private Double monthlyIncome;
    private Double annualIncome;
    private Double grandTotal;

    // GETTERS & SETTERS

    public String getAppellation() {
        return appellation;
    }

    public void setAppellation(String appellation) {
        this.appellation = appellation;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getRelationship() {
        return relationship;
    }

    public void setRelationship(String relationship) {
        this.relationship = relationship;
    }

    public String getFatherOrGuardianName() {
        return fatherOrGuardianName;
    }

    public void setFatherOrGuardianName(String fatherOrGuardianName) {
        this.fatherOrGuardianName = fatherOrGuardianName;
    }

    public String getMotherName() {
        return motherName;
    }

    public void setMotherName(String motherName) {
        this.motherName = motherName;
    }

    public String getReligion() {
        return religion;
    }

    public void setReligion(String religion) {
        this.religion = religion;
    }

    public String getCommunity() {
        return community;
    }

    public void setCommunity(String community) {
        this.community = community;
    }

    public String getOccupation() {
        return occupation;
    }

    public void setOccupation(String occupation) {
        this.occupation = occupation;
    }

    public String getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(String dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getMaritalStatus() {
        return maritalStatus;
    }

    public void setMaritalStatus(String maritalStatus) {
        this.maritalStatus = maritalStatus;
    }

    public String getCurrentState() {
        return currentState;
    }

    public void setCurrentState(String currentState) {
        this.currentState = currentState;
    }

    public String getCurrentDistrict() {
        return currentDistrict;
    }

    public void setCurrentDistrict(String currentDistrict) {
        this.currentDistrict = currentDistrict;
    }

    public String getCurrentTaluk() {
        return currentTaluk;
    }

    public void setCurrentTaluk(String currentTaluk) {
        this.currentTaluk = currentTaluk;
    }

    public String getCurrentRevenueVillage() {
        return currentRevenueVillage;
    }

    public void setCurrentRevenueVillage(String currentRevenueVillage) {
        this.currentRevenueVillage = currentRevenueVillage;
    }

    public String getCurrentStreetName() {
        return currentStreetName;
    }

    public void setCurrentStreetName(String currentStreetName) {
        this.currentStreetName = currentStreetName;
    }

    public String getCurrentBuildingNumber() {
        return currentBuildingNumber;
    }

    public void setCurrentBuildingNumber(String currentBuildingNumber) {
        this.currentBuildingNumber = currentBuildingNumber;
    }

    public String getCurrentPinCode() {
        return currentPinCode;
    }

    public void setCurrentPinCode(String currentPinCode) {
        this.currentPinCode = currentPinCode;
    }

    public String getPermanentAddressSameAsCurrent() {
        return permanentAddressSameAsCurrent;
    }

    public void setPermanentAddressSameAsCurrent(String permanentAddressSameAsCurrent) {
        this.permanentAddressSameAsCurrent = permanentAddressSameAsCurrent;
    }

    public String getPermanentState() {
        return permanentState;
    }

    public void setPermanentState(String permanentState) {
        this.permanentState = permanentState;
    }

    public String getPermanentDistrict() {
        return permanentDistrict;
    }

    public void setPermanentDistrict(String permanentDistrict) {
        this.permanentDistrict = permanentDistrict;
    }

    public String getPermanentTaluk() {
        return permanentTaluk;
    }

    public void setPermanentTaluk(String permanentTaluk) {
        this.permanentTaluk = permanentTaluk;
    }

    public String getPermanentRevenueVillage() {
        return permanentRevenueVillage;
    }

    public void setPermanentRevenueVillage(String permanentRevenueVillage) {
        this.permanentRevenueVillage = permanentRevenueVillage;
    }

    public String getPermanentStreetName() {
        return permanentStreetName;
    }

    public void setPermanentStreetName(String permanentStreetName) {
        this.permanentStreetName = permanentStreetName;
    }

    public String getPermanentBuildingNumber() {
        return permanentBuildingNumber;
    }

    public void setPermanentBuildingNumber(String permanentBuildingNumber) {
        this.permanentBuildingNumber = permanentBuildingNumber;
    }

    public String getPermanentPinCode() {
        return permanentPinCode;
    }

    public void setPermanentPinCode(String permanentPinCode) {
        this.permanentPinCode = permanentPinCode;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public void setMobileNumber(String mobileNumber) {
        this.mobileNumber = mobileNumber;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Integer getTotalFamilyMembers() {
        return totalFamilyMembers;
    }

    public void setTotalFamilyMembers(Integer totalFamilyMembers) {
        this.totalFamilyMembers = totalFamilyMembers;
    }

    public String getFamilyMembersJson() {
        return familyMembersJson;
    }

    public void setFamilyMembersJson(String familyMembersJson) {
        this.familyMembersJson = familyMembersJson;
    }

    public String getSourceOfIncome() {
        return sourceOfIncome;
    }

    public void setSourceOfIncome(String sourceOfIncome) {
        this.sourceOfIncome = sourceOfIncome;
    }

    public String getOtherIncomeSource() {
        return otherIncomeSource;
    }

    public void setOtherIncomeSource(String otherIncomeSource) {
        this.otherIncomeSource = otherIncomeSource;
    }

    public Double getMonthlyIncome() {
        return monthlyIncome;
    }

    public void setMonthlyIncome(Double monthlyIncome) {
        this.monthlyIncome = monthlyIncome;
    }

    public Double getAnnualIncome() {
        return annualIncome;
    }

    public void setAnnualIncome(Double annualIncome) {
        this.annualIncome = annualIncome;
    }

    public Double getGrandTotal() {
        return grandTotal;
    }

    public void setGrandTotal(Double grandTotal) {
        this.grandTotal = grandTotal;
    }
}
