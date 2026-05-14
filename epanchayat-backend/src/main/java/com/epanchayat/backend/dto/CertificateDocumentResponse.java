package com.epanchayat.backend.dto;

import com.epanchayat.backend.enums.DocumentType;

public class CertificateDocumentResponse {

    private DocumentType documentType;
    private String fileUrl;
    private String downloadUrl;

    public DocumentType getDocumentType() {
        return documentType;
    }

    public void setDocumentType(DocumentType documentType) {
        this.documentType = documentType;
    }

    public String getFileUrl() {
        return fileUrl;
    }

    public void setFileUrl(String fileUrl) {
        this.fileUrl = fileUrl;
    }

    public String getDownloadUrl() {
        return downloadUrl;
    }

    public void setDownloadUrl(String downloadUrl) {
        this.downloadUrl = downloadUrl;
    }
}
