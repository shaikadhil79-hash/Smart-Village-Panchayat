package com.epanchayat.backend.dto;

import java.util.List;

import com.epanchayat.backend.entity.CertificateApplication;
import com.epanchayat.backend.entity.CertificateDetails;
import com.epanchayat.backend.entity.CertificateStatusHistory;

public class CertificateApplicationDetailResponse {

    private CertificateApplication application;
    private List<CertificateDetails> details;
    private List<CertificateDocumentResponse> documents;
    private List<CertificateStatusHistory> statusHistory;

    public CertificateApplication getApplication() {
        return application;
    }

    public void setApplication(CertificateApplication application) {
        this.application = application;
    }

    public List<CertificateDetails> getDetails() {
        return details;
    }

    public void setDetails(List<CertificateDetails> details) {
        this.details = details;
    }

    public List<CertificateDocumentResponse> getDocuments() {
        return documents;
    }

    public void setDocuments(List<CertificateDocumentResponse> documents) {
        this.documents = documents;
    }

    public List<CertificateStatusHistory> getStatusHistory() {
        return statusHistory;
    }

    public void setStatusHistory(List<CertificateStatusHistory> statusHistory) {
        this.statusHistory = statusHistory;
    }
}
