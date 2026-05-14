package com.panchayat.smartvillage.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.web.multipart.MultipartFile;

import com.panchayat.smartvillage.dto.ComplaintDuplicateInsightDTO;
import com.panchayat.smartvillage.dto.ComplaintAiAnalysisDTO;
import com.panchayat.smartvillage.dto.ComplaintIntelligenceSummaryDTO;
import com.panchayat.smartvillage.dto.ComplaintRequestDTO;
import com.panchayat.smartvillage.dto.ComplaintResponseDTO;
import com.panchayat.smartvillage.entity.ComplaintStatus;
import com.panchayat.smartvillage.entity.ComplaintStatusHistory;

public interface ComplaintService {

    // ================= CITIZEN =================

    //ComplaintResponseDTO createComplaint(ComplaintRequestDTO request);

	ComplaintResponseDTO createComplaint(ComplaintRequestDTO request, MultipartFile image);
    ComplaintResponseDTO getComplaintById(Long id);

    List<ComplaintResponseDTO> getComplaintsByCitizen(Long citizenId);

    // 🔥 Optional (better filtering)
    List<ComplaintResponseDTO> getComplaintsByCitizenAndStatus(Long citizenId, ComplaintStatus status);


    // ================= WORKFLOW =================

    ComplaintResponseDTO updateStatus(Long complaintId,
                                      ComplaintStatus status,
                                      MultipartFile image,
                                      Long changedBy,
                                      String remarks);

    ComplaintResponseDTO assignOfficer(Long complaintId,
                                       Long officerId,
                                       Long changedBy,
                                       String remarks);

    ComplaintResponseDTO escalateComplaint(Long complaintId,
                                           Long changedBy,
                                           String remarks);


    // ================= DASHBOARD =================

    Page<ComplaintResponseDTO> getAllComplaints(int page, int size);

    Page<ComplaintResponseDTO> getComplaintsByStatus(ComplaintStatus status, int page, int size);

    List<ComplaintResponseDTO> getComplaintsByWard(Long wardId);

    List<ComplaintResponseDTO> getComplaintsByOfficer(Long officerId);

    ComplaintIntelligenceSummaryDTO getComplaintIntelligenceSummary();


    // ================= FILTER =================

    List<ComplaintResponseDTO> getComplaintsByVillage(Long villageId);

    // 🔥 FIXED (radius added)
    List<ComplaintResponseDTO> getNearbyComplaints(Double latitude, Double longitude, Double radiusKm);

    List<ComplaintStatusHistory> getComplaintHistory(Long complaintId);

    ComplaintDuplicateInsightDTO checkDuplicateComplaint(String category,
                                                         Double latitude,
                                                         Double longitude,
                                                         Double radiusKm,
                                                         Long wardId,
                                                         Long excludeComplaintId,
                                                         String title,
                                                         String description,
                                                         Long citizenId);
    
    ComplaintAiAnalysisDTO analyzeComplaintText(String title,
                                                String description,
                                                String category);


    // ================= DELETE =================

    boolean deactivateComplaint(Long id, Long actorId);
    
    void markSlaBreached(Long id);
}
