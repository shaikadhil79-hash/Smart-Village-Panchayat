package com.epanchayat.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.epanchayat.backend.entity.CertificateStatusHistory;

@Repository
public interface CertificateStatusHistoryRepository extends JpaRepository<CertificateStatusHistory, Long> {

    List<CertificateStatusHistory> findByApplicationIdOrderByChangedAtAsc(Long applicationId);
}
