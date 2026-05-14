package com.panchayat.smartvillage.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.panchayat.smartvillage.entity.Complaint;
import com.panchayat.smartvillage.entity.ComplaintStatus;
import com.panchayat.smartvillage.repository.ComplaintRepository;

@Component
public class SlaScheduler {

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private ComplaintService complaintService;

    // 🔥 Runs every 60 seconds
    @Scheduled(fixedRate = 60000)
    public void checkSlaBreaches() {

        List<ComplaintStatus> excluded = List.of(
                ComplaintStatus.RESOLVED,
                ComplaintStatus.CLOSED,
                ComplaintStatus.REJECTED,
                ComplaintStatus.SLA_BREACHED
        );

        List<Complaint> overdueComplaints =
                complaintRepository.findByActiveTrueAndSlaDeadlineBeforeAndStatusNotIn(
                        LocalDateTime.now(),
                        excluded
                );

        for (Complaint complaint : overdueComplaints) {

            try {
                // ✅ USE NEW METHOD (NOT updateStatus)
                complaintService.markSlaBreached(complaint.getId());

            } catch (Exception e) {
                // ✅ Prevent scheduler crash
                System.out.println("SLA update failed for complaint: " + complaint.getId());
            }
        }
    }
}