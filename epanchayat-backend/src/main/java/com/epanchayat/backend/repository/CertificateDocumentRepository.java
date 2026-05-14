package com.epanchayat.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.epanchayat.backend.entity.CertificateDocument;
import com.epanchayat.backend.enums.DocumentType;

@Repository
public interface CertificateDocumentRepository 
        extends JpaRepository<CertificateDocument, Long> {

    // 🔍 Get documents by application
    List<CertificateDocument> findByApplicationId(Long applicationId);

    // 🔍 Get specific document type
    List<CertificateDocument> findByApplicationIdAndDocumentType(
            Long applicationId, DocumentType documentType);
}