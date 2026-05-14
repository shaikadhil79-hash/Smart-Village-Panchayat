package com.ep.can_number.dto;

public class CanRecoveryResponse {

    private String canNumber;
    private String applicantName;
    private String mobileNumberMasked;

    public String getCanNumber() {
        return canNumber;
    }

    public void setCanNumber(String canNumber) {
        this.canNumber = canNumber;
    }

    public String getApplicantName() {
        return applicantName;
    }

    public void setApplicantName(String applicantName) {
        this.applicantName = applicantName;
    }

    public String getMobileNumberMasked() {
        return mobileNumberMasked;
    }

    public void setMobileNumberMasked(String mobileNumberMasked) {
        this.mobileNumberMasked = mobileNumberMasked;
    }
}
