package com.panchayat.smartvillage.repository;

import com.panchayat.smartvillage.entity.Complaint;
import com.panchayat.smartvillage.entity.ComplaintStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    // ================= BASIC FILTERS =================

    List<Complaint> findByCitizenIdAndActiveTrue(Long citizenId);

    // 🔥 FIXED (wardId instead of wardNumber)
    List<Complaint> findByWardIdAndActiveTrue(Long wardId);

    List<Complaint> findByAssignedOfficerIdAndActiveTrue(Long officerId);

    List<Complaint> findByStatusAndActiveTrue(ComplaintStatus status);

    // 🔥 NEW (village support)
    List<Complaint> findByVillageIdAndActiveTrue(Long villageId);

    // 🔥 REQUIRED for nearby
    List<Complaint> findByActiveTrue();


    // ================= PAGINATION =================

    Page<Complaint> findByActiveTrue(Pageable pageable);

    Page<Complaint> findByStatusAndActiveTrue(ComplaintStatus status, Pageable pageable);

    Page<Complaint> findByAssignedOfficerIdAndActiveTrue(Long officerId, Pageable pageable);


    // ================= SLA ENGINE =================

    List<Complaint> findByActiveTrueAndSlaDeadlineBeforeAndStatusNotIn(
            LocalDateTime now,
            List<ComplaintStatus> excludedStatuses
    );


    // ================= ANALYTICS =================

    long countByStatusAndActiveTrue(ComplaintStatus status);

    long countByActiveTrue();
    
    List<Complaint> findByCitizenIdAndStatusAndActiveTrue(Long citizenId, ComplaintStatus status);
}