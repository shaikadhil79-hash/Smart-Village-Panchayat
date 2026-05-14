package com.panchayat.smartvillage.controller;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Set;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.panchayat.smartvillage.dto.ComplaintAiAnalysisDTO;
import com.panchayat.smartvillage.dto.ComplaintAiAnalysisRequestDTO;
import com.panchayat.smartvillage.dto.ComplaintDuplicateInsightDTO;
import com.panchayat.smartvillage.dto.ComplaintIntelligenceSummaryDTO;
import com.panchayat.smartvillage.dto.ComplaintRequestDTO;
import com.panchayat.smartvillage.dto.ComplaintResponseDTO;
import com.panchayat.smartvillage.entity.ComplaintStatus;
import com.panchayat.smartvillage.entity.ComplaintStatusHistory;
import com.panchayat.smartvillage.service.ComplaintService;

import jakarta.validation.Valid;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private static final Logger log = LoggerFactory.getLogger(ComplaintController.class);
    private static final Set<String> PRIORITY_VIEW_ROLES = Set.of("ADMIN", "PANCHAYAT_ADMIN", "SUPER_ADMIN");

    @Autowired
    private ComplaintService complaintService;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private Validator validator;

    // ================== CREATE ==================

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ComplaintResponseDTO createComplaint(
            @RequestPart("data") MultipartFile data,
            @RequestPart(value = "image", required = false) MultipartFile image) {
        try {
            String requestData = new String(data.getBytes(), StandardCharsets.UTF_8);
            ComplaintRequestDTO request = objectMapper.readValue(requestData, ComplaintRequestDTO.class);
            log.info("Incoming complaint payload: {}", request);
            validateCreateRequest(request);
            return complaintService.createComplaint(request, image);
        } catch (java.io.IOException e) {
            log.error("FULL ERROR DURING COMPLAINT CREATION", e);
            throw new RuntimeException("Failed to parse complaint create request", e);
        } catch (RuntimeException e) {
            log.error("FULL ERROR DURING COMPLAINT CREATION", e);
            throw e;
        }
    }

    private void validateCreateRequest(ComplaintRequestDTO request) {
        Set<ConstraintViolation<ComplaintRequestDTO>> violations = validator.validate(request);
        if (!violations.isEmpty()) {
            violations.forEach(violation ->
                    log.warn("Complaint create validation failed field={} message={}",
                            violation.getPropertyPath(),
                            violation.getMessage()));
            throw new ConstraintViolationException(violations);
        }
    }

    // ================== GET ==================

    @GetMapping("/{id}")
    public ComplaintResponseDTO getComplaintById(@PathVariable Long id) {
        return complaintService.getComplaintById(id);
    }

    @GetMapping("/{id}/history")
    public List<ComplaintStatusHistory> getComplaintHistory(@PathVariable Long id) {
        return complaintService.getComplaintHistory(id);
    }

    @GetMapping("/duplicate-check")
    public ComplaintDuplicateInsightDTO checkDuplicateComplaint(
            @RequestParam String category,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lon,
            @RequestParam(required = false) Double radiusKm,
            @RequestParam(required = false) Long wardId,
            @RequestParam(required = false) Long excludeComplaintId,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) Long citizenId) {

        return complaintService.checkDuplicateComplaint(
                category,
                lat,
                lon,
                radiusKm,
                wardId,
                excludeComplaintId,
                title,
                description,
                citizenId
        );
    }

    @GetMapping("/citizen/{citizenId}")
    public List<ComplaintResponseDTO> getByCitizen(@PathVariable Long citizenId) {
        return complaintService.getComplaintsByCitizen(citizenId);
    }

    @GetMapping("/citizen/{citizenId}/status")
    public List<ComplaintResponseDTO> getByCitizenAndStatus(
            @PathVariable Long citizenId,
            @RequestParam ComplaintStatus status) {

        return complaintService.getComplaintsByCitizenAndStatus(citizenId, status);
    }

    // ================== STATUS ==================

    @PutMapping(value = "/{id}/status", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ComplaintResponseDTO updateStatus(
            @PathVariable Long id,
            @RequestParam ComplaintStatus status,
            @RequestParam(required = false) Long changedBy,
            @RequestParam(required = false) String remarks,
            @RequestPart(value = "image", required = false) MultipartFile image) {

        return complaintService.updateStatus(id, status, image, changedBy, remarks);
    }

    // ================== ASSIGN ==================

    @PutMapping("/{id}/assign")
    public ComplaintResponseDTO assignOfficer(
            @PathVariable Long id,
            @RequestParam Long officerId,
            @RequestParam(required = false) Long changedBy,
            @RequestParam(required = false) String remarks) {

        return complaintService.assignOfficer(id, officerId, changedBy, remarks);
    }

    @PutMapping("/{id}/escalate")
    public ComplaintResponseDTO escalateComplaint(
            @PathVariable Long id,
            @RequestParam(required = false) Long changedBy,
            @RequestParam(required = false) String remarks) {

        return complaintService.escalateComplaint(id, changedBy, remarks);
    }

    // ================== DASHBOARD ==================

    @GetMapping
    public Page<ComplaintResponseDTO> getAllComplaints(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return complaintService.getAllComplaints(page, size);
    }

    @GetMapping("/status")
    public Page<ComplaintResponseDTO> getByStatus(
            @RequestParam ComplaintStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return complaintService.getComplaintsByStatus(status, page, size);
    }

    @GetMapping("/intelligence/summary")
    public ComplaintIntelligenceSummaryDTO getComplaintIntelligenceSummary() {
        return complaintService.getComplaintIntelligenceSummary();
    }

    @PostMapping("/intelligence/analyze")
    public ResponseEntity<ComplaintAiAnalysisDTO> analyzeComplaint(@Valid @RequestBody ComplaintAiAnalysisRequestDTO request) {
        log.info(
                "Received complaint AI analysis request with titleLength={}, descriptionLength={}, category={}",
                request.getTitle() != null ? request.getTitle().length() : 0,
                request.getDescription() != null ? request.getDescription().length() : 0,
                request.getCategory()
        );
        ComplaintAiAnalysisDTO response = complaintService.analyzeComplaintText(
                request.getTitle(),
                request.getDescription(),
                request.getCategory()
        );
        String viewerRole = currentPriorityViewerRole();
        boolean canViewPriority = canViewPriority();
        log.info("Priority visibility check for complaint AI analysis role={} canViewPriority={}", viewerRole, canViewPriority);
        if (!canViewPriority) {
            response.setPriority(null);
            response.setPriorityConfidence(null);
        }
        log.info(
                "Returning complaint AI analysis response category={}, predictedCategory={}, confidence={}, summaryPresent={}, priority={}, priorityConfidence={}, modelAvailable={}, message={}",
                response.getCategory(),
                response.getPredictedCategory(),
                response.getConfidence(),
                response.getSummary() != null && !response.getSummary().isBlank(),
                response.getPriority(),
                response.getPriorityConfidence(),
                response.isModelAvailable(),
                response.getMessage()
        );
        log.info(
                "Complaint AI analysis response before return role={}, priority={}, priorityConfidence={}",
                viewerRole,
                response.getPriority(),
                response.getPriorityConfidence()
        );
        return ResponseEntity.ok(response);
    }

    private boolean canViewPriority() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return false;
        }

        return authentication.getAuthorities().stream()
                .map(grantedAuthority -> grantedAuthority.getAuthority())
                .filter(authority -> authority.startsWith("ROLE_"))
                .map(authority -> authority.substring(5))
                .map(role -> role == null ? "" : role.trim().toUpperCase())
                .anyMatch(PRIORITY_VIEW_ROLES::contains);
    }

    private String currentPriorityViewerRole() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return "ANONYMOUS";
        }

        return authentication.getAuthorities().stream()
                .map(grantedAuthority -> grantedAuthority.getAuthority())
                .filter(authority -> authority.startsWith("ROLE_"))
                .map(authority -> authority.substring(5))
                .map(role -> role == null ? "" : role.trim().toUpperCase())
                .findFirst()
                .orElse("UNKNOWN");
    }

    // ================== FILTER ==================

    @GetMapping("/ward/{wardId}")
    public List<ComplaintResponseDTO> getByWard(@PathVariable Long wardId) {
        return complaintService.getComplaintsByWard(wardId);
    }

    @GetMapping("/officer/{officerId}")
    public List<ComplaintResponseDTO> getByOfficer(@PathVariable Long officerId) {
        return complaintService.getComplaintsByOfficer(officerId);
    }

    @GetMapping("/village/{villageId}")
    public List<ComplaintResponseDTO> getByVillage(@PathVariable Long villageId) {
        return complaintService.getComplaintsByVillage(villageId);
    }

    // 🔥 NEARBY SEARCH (ADVANCED FEATURE)
    @GetMapping("/nearby")
    public List<ComplaintResponseDTO> getNearbyComplaints(
            @RequestParam Double lat,
            @RequestParam Double lon,
            @RequestParam(required = false) Double radiusKm) {

        return complaintService.getNearbyComplaints(lat, lon, radiusKm);
    }

    // ================== DELETE ==================

    @DeleteMapping("/{id}")
    public String deactivateComplaint(@PathVariable Long id,
                                      @RequestParam(required = false) Long actorId) {

        boolean deleted = complaintService.deactivateComplaint(id, actorId);

        return deleted ? "Complaint deactivated successfully" : "Failed to deactivate";
    }
}
