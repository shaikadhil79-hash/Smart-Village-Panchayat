package com.panchayat.smartvillage.serviceImp;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import org.springframework.web.multipart.MultipartFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.panchayat.smartvillage.client.MasterFeignClient;
import com.panchayat.smartvillage.client.UserFeignClient;
import com.panchayat.smartvillage.dto.ComplaintAiAnalysisDTO;
import com.panchayat.smartvillage.dto.ComplaintCategory;
import com.panchayat.smartvillage.dto.ComplaintDuplicateInsightDTO;
import com.panchayat.smartvillage.dto.ComplaintIntelligenceSummaryDTO;
import com.panchayat.smartvillage.dto.ComplaintPriority;
import com.panchayat.smartvillage.dto.ComplaintRequestDTO;
import com.panchayat.smartvillage.dto.ComplaintResponseDTO;
import com.panchayat.smartvillage.dto.ComplaintWardInsightDTO;
import com.panchayat.smartvillage.dto.UserResponseDTO;
import com.panchayat.smartvillage.entity.Complaint;
import com.panchayat.smartvillage.entity.ComplaintStatus;
import com.panchayat.smartvillage.entity.ComplaintStatusHistory;
import com.panchayat.smartvillage.exception.InvalidStatusTransitionException;
import com.panchayat.smartvillage.repository.ComplaintRepository;
import com.panchayat.smartvillage.repository.ComplaintStatusHistoryRepository;
import com.panchayat.smartvillage.service.AIService;
import com.panchayat.smartvillage.service.ComplaintService;

import jakarta.transaction.Transactional;

@Service
public class ComplaintServiceImpl implements ComplaintService {

    private static final Logger log = LoggerFactory.getLogger(ComplaintServiceImpl.class);
    private static final long SYSTEM_USER_ID = 0L;
    private static final Set<String> CITIZEN_ROLES = Set.of("CITIZEN", "USER");
    private static final Set<String> REVIEW_ROLES = Set.of("MANAGER", "ADMIN", "PANCHAYAT_ADMIN", "SUPER_ADMIN");
    private static final Set<String> MANAGER_ROLES = Set.of("MANAGER");
    private static final Set<String> VERIFIER_ROLES = Set.of("VERIFIER");
    private static final Set<String> ADMIN_WORKFLOW_ROLES = Set.of("ADMIN", "PANCHAYAT_ADMIN", "SUPER_ADMIN");
    private static final Set<String> ADMIN_MONITOR_ROLES = Set.of("ADMIN", "PANCHAYAT_ADMIN", "SUPER_ADMIN");
    private static final Set<String> BREACH_MANAGER_ROLES = Set.of("MANAGER");
    private static final Set<String> WORKER_ROLES = Set.of("WORKER", "STAFF", "SERVICE", "COLLECTOR", "VOLUNTEER", "OFFICER");
    private static final Set<String> PRIORITY_VIEW_ROLES = Set.of("ADMIN", "PANCHAYAT_ADMIN", "SUPER_ADMIN");

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private ComplaintStatusHistoryRepository historyRepository;

    @Autowired
    private UserFeignClient userFeignClient;

    @Autowired
    private MasterFeignClient masterFeignClient;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private AIService aiService;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @PostConstruct
    @Transactional
    public void synchronizeComplaintStatusConstraint() {
        String allowedStatuses = Arrays.stream(ComplaintStatus.values())
                .map(Enum::name)
                .map(status -> "'" + status + "'")
                .collect(Collectors.joining(", "));

        jdbcTemplate.execute("ALTER TABLE complaints DROP CONSTRAINT IF EXISTS complaints_status_check");
        jdbcTemplate.execute(
                "ALTER TABLE complaints ADD CONSTRAINT complaints_status_check CHECK (status IN (" + allowedStatuses + "))"
        );
        log.info("Synchronized complaints_status_check constraint with enum values {}", Arrays.toString(ComplaintStatus.values()));
    }

    @PostConstruct
    @Transactional
    public void synchronizeComplaintStatusHistoryConstraints() {
        String allowedStatuses = Arrays.stream(ComplaintStatus.values())
                .map(Enum::name)
                .map(status -> "'" + status + "'")
                .collect(Collectors.joining(", "));

        jdbcTemplate.execute("ALTER TABLE complaint_status_history ALTER COLUMN old_status DROP NOT NULL");
        jdbcTemplate.execute("ALTER TABLE complaint_status_history DROP CONSTRAINT IF EXISTS complaint_status_history_old_status_check");
        jdbcTemplate.execute("ALTER TABLE complaint_status_history DROP CONSTRAINT IF EXISTS complaint_status_history_new_status_check");
        int normalizedRows = jdbcTemplate.update(
                "UPDATE complaint_status_history " +
                "SET old_status = NULL " +
                "WHERE old_status = new_status"
        );
        jdbcTemplate.execute(
                "ALTER TABLE complaint_status_history ADD CONSTRAINT complaint_status_history_old_status_check CHECK (old_status IS NULL OR old_status IN (" + allowedStatuses + "))"
        );
        jdbcTemplate.execute(
                "ALTER TABLE complaint_status_history ADD CONSTRAINT complaint_status_history_new_status_check CHECK (new_status IN (" + allowedStatuses + ") AND (old_status IS NULL OR old_status <> new_status))"
        );
        if (normalizedRows > 0) {
            log.warn("Normalized {} legacy complaint status history rows from no-op transitions to initial-state entries", normalizedRows);
        }
        log.info("Synchronized complaint_status_history status constraints with enum values {}", Arrays.toString(ComplaintStatus.values()));
    }

    @PostConstruct
    @Transactional
    public void repairLegacySlaBreachedComplaints() {
        List<Complaint> legacyBreachedComplaints = complaintRepository.findByActiveTrue()
                .stream()
                .filter(this::needsEscalationBackfill)
                .toList();

        if (legacyBreachedComplaints.isEmpty()) {
            return;
        }

        legacyBreachedComplaints.forEach(this::applySlaBreachedEscalationState);
        complaintRepository.saveAll(legacyBreachedComplaints);
        log.info("Backfilled escalation metadata for {} SLA_BREACHED complaints", legacyBreachedComplaints.size());
    }

    @Override
    public ComplaintResponseDTO createComplaint(ComplaintRequestDTO request, MultipartFile image) {
        try {
            AuthContext auth = requireAuthContext();
            ensureRole(auth.role(), CITIZEN_ROLES, "Only users can create complaints");
            ComplaintRequestDTO normalizedRequest = validateAndNormalizeCreateRequest(request);
            validateCitizenMapping(normalizedRequest.getCitizenId(), auth.userId());
            Long citizenId = normalizedRequest.getCitizenId();

            UserResponseDTO user = userFeignClient.getUserById(citizenId);
            if (user == null) {
                throw new IllegalArgumentException("Authenticated citizen was not found");
            }

            var ward = userFeignClient.getWardByUserId(citizenId);
            if (ward == null || ward.getWardid() == null) {
                throw new IllegalArgumentException("Citizen does not have a mapped ward");
            }

            var location = masterFeignClient.getFullLocation(ward.getWardid());
            if (location == null) {
                throw new IllegalArgumentException("Ward location mapping was not found");
            }

            UserResponseDTO officer = null;
            try {
                officer = userFeignClient.getOfficerByWardId(ward.getWardid());
            } catch (Exception ex) {
                log.warn("Officer lookup failed during complaint creation for wardId={}", ward.getWardid(), ex);
                officer = null;
            }

            Complaint complaint = new Complaint();
            ComplaintAiAnalysisDTO aiAnalysis = analyzeComplaintText(
                    normalizedRequest.getTitle(),
                    normalizedRequest.getDescription(),
                    normalizedRequest.getCategory().name()
            );
            ComplaintCategory resolvedCategory = resolveCategory(normalizedRequest.getCategory(), aiAnalysis.getPredictedCategory());
            String finalPriority = resolvePriority(normalizedRequest.getPriority(), aiAnalysis.getPriority());

            if (aiAnalysis.getPriority() == null) {
                log.warn(
                        "AI priority is null before complaint save. predictedCategory='{}', confidence={}, summaryPresent={}, modelAvailable={}, message={}",
                        aiAnalysis.getPredictedCategory(),
                        aiAnalysis.getConfidence(),
                        aiAnalysis.getSummary() != null && !aiAnalysis.getSummary().isBlank(),
                        aiAnalysis.isModelAvailable(),
                        aiAnalysis.getMessage()
                );
            }

            complaint.setTitle(normalizedRequest.getTitle());
            complaint.setDescription(normalizedRequest.getDescription());
            complaint.setCategory(toStoredCategory(resolvedCategory));
            complaint.setCategorySource(resolveCategorySource(normalizedRequest.getCategory(), resolvedCategory));
            complaint.setAiPredictedCategory(toStoredCategory(normalizeCategory(aiAnalysis.getPredictedCategory())));
            complaint.setAiConfidence(aiAnalysis.getConfidence());
            complaint.setAiSummary(aiAnalysis.getSummary());
            complaint.setAiModel(aiAnalysis.getModel());
            complaint.setAiProcessedAt(aiAnalysis.isModelAvailable() ? LocalDateTime.now() : null);
            complaint.setPriority(finalPriority);
            complaint.setWardId(ward.getWardid());
            complaint.setVillageId(location.getVillageId());
            complaint.setLatitude(normalizedRequest.getLatitude());
            complaint.setLongitude(normalizedRequest.getLongitude());
            complaint.setCitizenId(citizenId);
            complaint.setStatus(ComplaintStatus.SUBMITTED);
            complaint.setCreatedAt(LocalDateTime.now());
            complaint.setUpdatedAt(LocalDateTime.now());
            complaint.setSlaDeadline(LocalDateTime.now().plusHours(24));
            complaint.setActive(true);
            complaint.setDuplicate(false);
            complaint.setFake(false);

            complaint.setTitle(normalizedRequest.getTitle());
            complaint.setDescription(normalizedRequest.getDescription());
            if (complaint.getCategory() == null) {
                complaint.setCategory(toStoredCategory(ComplaintCategory.OTHER));
            }
            complaint.setDuplicate(!findPotentialDuplicates(
                    complaint.getCategory(),
                    normalizedRequest.getLatitude(),
                    normalizedRequest.getLongitude(),
                    ward.getWardid(),
                    0.5,
                    normalizedRequest.getTitle(),
                    normalizedRequest.getDescription(),
                    citizenId
            ).isEmpty());
            complaint.setFake(false);
            if (complaint.getStatus() == null) {
                complaint.setStatus(ComplaintStatus.SUBMITTED);
            }

            log.info(
                    "Complaint prepared before save title='{}', category='{}', aiPredictedCategory='{}', priority='{}', aiProcessedAt={}, citizenId={}",
                    complaint.getTitle(),
                    complaint.getCategory(),
                    complaint.getAiPredictedCategory(),
                    complaint.getPriority(),
                    complaint.getAiProcessedAt(),
                    complaint.getCitizenId()
            );

            if (image != null && !image.isEmpty()) {
                try {
                    complaint.setImageUrl(fileStorageService.uploadFile(image));
                } catch (IOException ex) {
                    throw new RuntimeException("Image upload failed", ex);
                }
            }

            if (officer != null && officer.getId() != null && isWorkerRole(officer.getRole())) {
                complaint.setAssignedOfficerId(officer.getId());
            }

            log.error(
                    "Before save -> title={}, category={}, priority={}, status={}, duplicate={}, fake={}",
                    complaint.getTitle(),
                    complaint.getCategory(),
                    complaint.getPriority(),
                    complaint.getStatus(),
                    complaint.isDuplicate(),
                    complaint.isFake()
            );

            System.out.println("Saving complaint with priority: " + complaint.getPriority());
            Complaint saved = complaintRepository.save(complaint);
            logStatusChange(saved.getId(), null, ComplaintStatus.SUBMITTED, auth.userId(), "Complaint created");
            return mapToResponse(saved);
        } catch (DataIntegrityViolationException e) {
            log.error("Complaint creation failed due to database constraint violation request={}", request, e);
            throw new IllegalArgumentException("Complaint data could not be saved. Check category, priority, location, and citizen mapping.");
        } catch (Exception e) {
            log.error("FULL ERROR DURING COMPLAINT CREATION", e);
            throw e;
        }
    }

    @Override
    public ComplaintResponseDTO getComplaintById(Long id) {
        Long complaintId = id == null ? 0L : id;
        Complaint complaint = complaintRepository.findById(complaintId)
                .filter(Complaint::isActive)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        complaint = normalizeBreachedComplaintIfNeeded(complaint);
        ensureReadAccess(complaint);
        return mapToResponse(complaint);
    }

    @Override
    public List<ComplaintResponseDTO> getComplaintsByCitizen(Long citizenId) {
        AuthContext auth = requireAuthContext();
        if (!isSupervisoryRole(auth.role())) {
            ensureActorMatches(auth.userId(), citizenId);
        }

        return complaintRepository.findByCitizenIdAndActiveTrue(citizenId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<ComplaintResponseDTO> getComplaintsByCitizenAndStatus(Long citizenId, ComplaintStatus status) {
        AuthContext auth = requireAuthContext();
        if (!isSupervisoryRole(auth.role())) {
            ensureActorMatches(auth.userId(), citizenId);
        }

        return complaintRepository.findByCitizenIdAndStatusAndActiveTrue(citizenId, status)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public ComplaintResponseDTO updateStatus(Long id,
                                             ComplaintStatus targetStatus,
                                             MultipartFile image,
                                             Long changedBy,
                                             String remarks) {
        AuthContext auth = requireAuthContext();
        validateRequestedActor(changedBy, auth.userId());

        Long complaintId = id == null ? 0L : id;
        Complaint complaint = complaintRepository.findById(complaintId)
                .filter(Complaint::isActive)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        ComplaintStatus currentStatus = complaint.getStatus();
        complaint = normalizeBreachedComplaintIfNeeded(complaint);
        currentStatus = complaint.getStatus();
        validateWorkflowAction(complaint, currentStatus, targetStatus, auth);

        if (!isValidTransition(currentStatus, targetStatus)) {
            throw new InvalidStatusTransitionException(currentStatus.name(), targetStatus.name());
        }

        if (targetStatus == ComplaintStatus.REJECTED && !hasText(remarks)) {
            throw new IllegalArgumentException("Remarks are required when rejecting a complaint");
        }

        if (image != null && !image.isEmpty()) {
            try {
                complaint.setResolutionImageUrl(fileStorageService.uploadFile(image));
            } catch (IOException ex) {
                throw new RuntimeException("Image upload failed", ex);
            }
        }

        complaint.setStatus(targetStatus);
        complaint.setUpdatedAt(LocalDateTime.now());

        if (targetStatus == ComplaintStatus.IN_REVIEW
                || targetStatus == ComplaintStatus.VERIFIED
                || targetStatus == ComplaintStatus.REJECTED) {
            complaint.setReviewedById(auth.userId());
        }

        if (targetStatus == ComplaintStatus.APPROVED) {
            complaint.setAssignedById(auth.userId());
        }

        if (targetStatus == ComplaintStatus.ISSUED) {
            complaint.setClosedById(auth.userId());
            complaint.setResolvedAt(LocalDateTime.now());
        }

        if (targetStatus == ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(LocalDateTime.now());
        }

        if (targetStatus == ComplaintStatus.CLOSED) {
            complaint.setClosedById(auth.userId());
        }

        if (targetStatus == ComplaintStatus.ESCALATED) {
            complaint.setEscalatedById(auth.userId());
            complaint.setEscalatedAt(LocalDateTime.now());
        }

        Complaint updated = complaintRepository.save(complaint);
        logStatusChange(updated.getId(), currentStatus, targetStatus, auth.userId(), normalizeText(remarks));
        return mapToResponse(updated);
    }

    @Override
    public ComplaintAiAnalysisDTO analyzeComplaintText(String title, String description, String category) {
        ComplaintAiAnalysisDTO analysis = new ComplaintAiAnalysisDTO();
        String normalizedTitle = normalizeText(title);
        String normalizedDescription = normalizeText(description);
        if (normalizedTitle == null || normalizedDescription == null) {
            analysis.setPredictedCategory(ComplaintCategory.OTHER.name());
            analysis.setSummary(normalizedDescription != null ? normalizedDescription : normalizedTitle);
            analysis.setModelAvailable(false);
            analysis.setMessage("Title and description are required for AI analysis.");
            return analysis;
        }
        String complaintText = normalizedTitle + ". " + normalizedDescription;

        try {
            analysis = aiService.analyzeComplaint(complaintText);
            log.info(
                    "AI priority received for complaint text: priority={}, priorityConfidence={}",
                    analysis.getPriority(),
                    analysis.getPriorityConfidence()
            );
        } catch (Exception ex) {
            log.warn("AI prediction failed: {}", ex.getMessage());
            analysis.setPredictedCategory(ComplaintCategory.OTHER.name());
            analysis.setSummary(normalizedDescription);
            analysis.setPriority(null);
            analysis.setPriorityConfidence(null);
            analysis.setModelAvailable(false);
            analysis.setMessage("AI service is unavailable right now. Manual category will be used.");
        }

        return analysis;
    }

    @Override
    public ComplaintResponseDTO assignOfficer(Long complaintId,
                                              Long officerId,
                                              Long changedBy,
                                              String remarks) {
        AuthContext auth = requireAuthContext();
        validateRequestedActor(changedBy, auth.userId());
        ensureRole(auth.role(), REVIEW_ROLES, "Only manager or admin roles can assign complaints");

        UserResponseDTO assignee = userFeignClient.getUserById(officerId);
        ensureAssigneeRole(assignee);

        @SuppressWarnings("null")
        Complaint complaint = complaintRepository.findById(complaintId)
                .filter(Complaint::isActive)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        complaint = normalizeBreachedComplaintIfNeeded(complaint);

        if (!canAssignForRole(complaint, auth.role())) {
            if (complaint.getStatus() == ComplaintStatus.SLA_BREACHED) {
                throw new AccessDeniedException("SLA breached complaints can only be assigned by a manager");
            }
            throw new IllegalStateException("Only reviewed or escalated complaints can be assigned");
        }

        ComplaintStatus oldStatus = complaint.getStatus();
        complaint.setAssignedOfficerId(officerId);
        complaint.setAssignedById(auth.userId());
        complaint.setStatus(ComplaintStatus.ASSIGNED);
        complaint.setUpdatedAt(LocalDateTime.now());

        Complaint updated = complaintRepository.save(complaint);
        logStatusChange(updated.getId(), oldStatus, ComplaintStatus.ASSIGNED, auth.userId(), normalizeText(remarks));
        return mapToResponse(updated);
    }

    @Override
    public ComplaintResponseDTO escalateComplaint(Long complaintId, Long changedBy, String remarks) {
        AuthContext auth = requireAuthContext();
        validateRequestedActor(changedBy, auth.userId());
        ensureRole(auth.role(), ADMIN_MONITOR_ROLES, "Only admin roles can escalate complaints");

        @SuppressWarnings("null")
        Complaint complaint = complaintRepository.findById(complaintId)
                .filter(Complaint::isActive)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        complaint = normalizeBreachedComplaintIfNeeded(complaint);

        ComplaintStatus currentStatus = complaint.getStatus();
        if (isTerminalState(currentStatus)) {
            throw new IllegalStateException("Closed complaints cannot be escalated");
        }
        if (currentStatus == ComplaintStatus.ESCALATED) {
            throw new IllegalStateException("Complaint is already escalated");
        }

        complaint.setStatus(ComplaintStatus.ESCALATED);
        complaint.setEscalatedById(auth.userId());
        complaint.setEscalatedAt(LocalDateTime.now());
        complaint.setUpdatedAt(LocalDateTime.now());

        Complaint updated = complaintRepository.save(complaint);
        logStatusChange(updated.getId(), currentStatus, ComplaintStatus.ESCALATED, auth.userId(), normalizeText(remarks));
        return mapToResponse(updated);
    }

    @Override
    public Page<ComplaintResponseDTO> getAllComplaints(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return complaintRepository.findByActiveTrue(pageable).map(this::mapToResponse);
    }

    @Override
    public Page<ComplaintResponseDTO> getComplaintsByStatus(ComplaintStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return complaintRepository.findByStatusAndActiveTrue(status, pageable).map(this::mapToResponse);
    }

    @Override
    public List<ComplaintResponseDTO> getComplaintsByWard(Long wardId) {
        return complaintRepository.findByWardIdAndActiveTrue(wardId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<ComplaintResponseDTO> getComplaintsByOfficer(Long officerId) {
        AuthContext auth = requireAuthContext();
        if (!isSupervisoryRole(auth.role())) {
            ensureActorMatches(auth.userId(), officerId);
        }

        return complaintRepository.findByAssignedOfficerIdAndActiveTrue(officerId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public ComplaintIntelligenceSummaryDTO getComplaintIntelligenceSummary() {
        List<Complaint> complaints = complaintRepository.findByActiveTrue();
        LocalDateTime now = LocalDateTime.now();
        List<Complaint> activeCases = complaints.stream()
                .filter(complaint -> complaint.getStatus() == ComplaintStatus.RAISED
                        || complaint.getStatus() == ComplaintStatus.IN_PROGRESS)
                .toList();

        List<ComplaintWardInsightDTO> complaintsByWard = complaints.stream()
                .collect(java.util.stream.Collectors.groupingBy(Complaint::getWardId, java.util.stream.Collectors.counting()))
                .entrySet()
                .stream()
                .map(entry -> new ComplaintWardInsightDTO(
                        entry.getKey(),
                        resolveWardName(entry.getKey()),
                        entry.getValue()
                ))
                .sorted((left, right) -> Long.compare(right.getCount(), left.getCount()))
                .toList();

        ComplaintIntelligenceSummaryDTO summary = new ComplaintIntelligenceSummaryDTO();
        summary.setTotalActiveComplaints(activeCases.size());
        summary.setSlaBreachedCount(complaints.stream()
                .filter(complaint -> complaint.getStatus() == ComplaintStatus.SLA_BREACHED)
                .count());
        summary.setOverdueOpenCount(complaints.stream()
                .filter(complaint -> complaint.getStatus() == ComplaintStatus.RAISED
                        || complaint.getStatus() == ComplaintStatus.IN_PROGRESS)
                .filter(complaint -> complaint.getSlaDeadline() != null && complaint.getSlaDeadline().isBefore(now))
                .count());
        summary.setComplaintsByWard(complaintsByWard);
        summary.setHotspotWard(complaintsByWard.isEmpty() ? null : complaintsByWard.get(0));
        return summary;
    }

    @Override
    public List<ComplaintResponseDTO> getComplaintsByVillage(Long villageId) {
        return complaintRepository.findByVillageIdAndActiveTrue(villageId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<ComplaintResponseDTO> getNearbyComplaints(Double lat, Double lon, Double radiusKm) {
        double radius = radiusKm != null ? radiusKm : 5.0;
        return complaintRepository.findByActiveTrue()
                .stream()
                .filter(c -> c.getLatitude() != null && c.getLongitude() != null)
                .filter(c -> distance(lat, lon, c.getLatitude(), c.getLongitude()) <= radius)
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<ComplaintStatusHistory> getComplaintHistory(Long complaintId) {
        @SuppressWarnings("null")
        Complaint complaint = complaintRepository.findById(complaintId)
                .filter(Complaint::isActive)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
        ensureReadAccess(complaint);
        return historyRepository.findByComplaintIdOrderByChangedAtAsc(complaintId);
    }

    @Override
    public ComplaintDuplicateInsightDTO checkDuplicateComplaint(String category,
                                                                Double latitude,
                                                                Double longitude,
                                                                Double radiusKm,
                                                                Long wardId,
                                                                Long excludeComplaintId,
                                                                String title,
                                                                String description,
                                                                Long citizenId) {
        double effectiveRadius = radiusKm != null ? radiusKm : 0.5;
        List<ComplaintResponseDTO> matches = findPotentialDuplicates(
                category,
                latitude,
                longitude,
                wardId,
                effectiveRadius,
                title,
                description,
                citizenId
        )
                .stream()
                .filter(complaint -> excludeComplaintId == null || !excludeComplaintId.equals(complaint.getId()))
                .sorted((left, right) -> {
                    LocalDateTime leftTime = left.getCreatedAt() != null ? left.getCreatedAt() : LocalDateTime.MIN;
                    LocalDateTime rightTime = right.getCreatedAt() != null ? right.getCreatedAt() : LocalDateTime.MIN;
                    return rightTime.compareTo(leftTime);
                })
                .limit(5)
                .map(this::mapToResponse)
                .toList();

        ComplaintDuplicateInsightDTO insight = new ComplaintDuplicateInsightDTO();
        insight.setDuplicateLikely(!matches.isEmpty());
        insight.setCategory(category);
        insight.setRadiusKm(effectiveRadius);
        insight.setWardId(wardId);
        insight.setWardName(resolveWardName(wardId));
        insight.setNearbyMatchCount(matches.size());
        insight.setNearbyMatches(matches);
        return insight;
    }

    @Override
    public boolean deactivateComplaint(Long id, Long actorId) {
        AuthContext auth = requireAuthContext();
        validateRequestedActor(actorId, auth.userId());

        Long deactId = id == null ? 0L : id;
        Complaint complaint = complaintRepository.findById(deactId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        if (CITIZEN_ROLES.contains(normalizeRole(auth.role()))) {
            if (!complaint.getCitizenId().equals(auth.userId())) {
                throw new AccessDeniedException("You can only remove your own complaints from the list");
            }
            if (complaint.getStatus() != ComplaintStatus.CLOSED) {
                throw new AccessDeniedException("Only closed complaints can be removed from your list");
            }
        } else {
            ensureRole(auth.role(), REVIEW_ROLES, "Only manager or admin roles can deactivate complaints");
        }

        complaint.setActive(false);
        complaint.setUpdatedAt(LocalDateTime.now());
        complaintRepository.save(complaint);
        return true;
    }

    @Override
    @Transactional
    public void markSlaBreached(Long id) {
        Long msId = id == null ? 0L : id;
        Complaint complaint = complaintRepository.findById(msId)
                .filter(Complaint::isActive)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        if (isTerminalState(complaint.getStatus())) {
            return;
        }

        if (isLinearWorkflowStatus(complaint.getStatus())) {
            return;
        }

        ComplaintStatus oldStatus = complaint.getStatus();
        complaint.setStatus(ComplaintStatus.SLA_BREACHED);
        applySlaBreachedEscalationState(complaint);
        complaint.setUpdatedAt(LocalDateTime.now());
        complaintRepository.save(complaint);

        logStatusChange(complaint.getId(), oldStatus, ComplaintStatus.SLA_BREACHED, SYSTEM_USER_ID, "SLA deadline breached");
    }

    private boolean isValidTransition(ComplaintStatus current, ComplaintStatus target) {
        if (target == ComplaintStatus.SLA_BREACHED) {
            return false;
        }

        return switch (current) {
            case SUBMITTED -> target == ComplaintStatus.IN_REVIEW || target == ComplaintStatus.REJECTED;
            case IN_REVIEW -> target == ComplaintStatus.VERIFIED || target == ComplaintStatus.REJECTED;
            case VERIFIED -> target == ComplaintStatus.APPROVED
                    || target == ComplaintStatus.REJECTED
                    || target == ComplaintStatus.ASSIGNED
                    || target == ComplaintStatus.ESCALATED;
            case APPROVED -> target == ComplaintStatus.ISSUED || target == ComplaintStatus.REJECTED;
            case ISSUED, REJECTED -> false;
            case RAISED -> target == ComplaintStatus.VERIFIED
                    || target == ComplaintStatus.REJECTED
                    || target == ComplaintStatus.ESCALATED;
            case ESCALATED -> target == ComplaintStatus.ASSIGNED || target == ComplaintStatus.IN_PROGRESS;
            case SLA_BREACHED -> target == ComplaintStatus.VERIFIED
                    || target == ComplaintStatus.ASSIGNED
                    || target == ComplaintStatus.IN_PROGRESS
                    || target == ComplaintStatus.RESOLVED
                    || target == ComplaintStatus.CLOSED
                    || target == ComplaintStatus.ESCALATED;
            case ASSIGNED -> target == ComplaintStatus.IN_PROGRESS;
            case IN_PROGRESS -> target == ComplaintStatus.RESOLVED || target == ComplaintStatus.ESCALATED;
            case RESOLVED -> target == ComplaintStatus.CLOSED || target == ComplaintStatus.ESCALATED;
            default -> false;
        };
    }

    private boolean isTerminalState(ComplaintStatus status) {
        return status == ComplaintStatus.ISSUED
                || status == ComplaintStatus.RESOLVED
                || status == ComplaintStatus.CLOSED
                || status == ComplaintStatus.REJECTED;
    }

    private List<Complaint> findPotentialDuplicates(String category,
                                                    Double latitude,
                                                    Double longitude,
                                                    Long wardId,
                                                    double radiusKm,
                                                    String title,
                                                    String description,
                                                    Long citizenId) {
        ComplaintCategory normalizedCategory = normalizeCategory(category);
        if (normalizedCategory == null) {
            return List.of();
        }

        String submittedText = buildComparableText(title, description);

        return complaintRepository.findByActiveTrue()
                .stream()
                .filter(complaint -> !isTerminalState(complaint.getStatus()))
                .filter(complaint -> complaint.getCategory() != null
                        && normalizedCategory == normalizeCategory(complaint.getCategory()))
                .filter(complaint -> isNearbyOrSameWard(complaint, latitude, longitude, wardId, radiusKm))
                .filter(complaint -> isDuplicateSignalMatch(complaint, submittedText, citizenId))
                .toList();
    }

    private boolean isDuplicateSignalMatch(Complaint complaint,
                                           String submittedText,
                                           Long citizenId) {
        boolean sameCitizen = citizenId != null && citizenId.equals(complaint.getCitizenId());
        boolean recentlyRaised = complaint.getCreatedAt() != null
                && complaint.getCreatedAt().isAfter(LocalDateTime.now().minusDays(30));
        double textSimilarity = calculateTextSimilarity(
                submittedText,
                buildComparableText(complaint.getTitle(), complaint.getDescription())
        );

        return sameCitizen || recentlyRaised || textSimilarity >= 0.18;
    }

    private boolean isLinearWorkflowStatus(ComplaintStatus status) {
        return status == ComplaintStatus.SUBMITTED
                || status == ComplaintStatus.IN_REVIEW
                || status == ComplaintStatus.VERIFIED
                || status == ComplaintStatus.APPROVED
                || status == ComplaintStatus.ISSUED
                || status == ComplaintStatus.REJECTED;
    }

    private String buildComparableText(String title, String description) {
        String normalizedTitle = normalizeText(title);
        String normalizedDescription = normalizeText(description);

        if (normalizedTitle == null && normalizedDescription == null) {
            return "";
        }

        if (normalizedTitle == null) {
            return normalizedDescription;
        }

        if (normalizedDescription == null) {
            return normalizedTitle;
        }

        return normalizedTitle + " " + normalizedDescription;
    }

    private double calculateTextSimilarity(String left, String right) {
        var leftTokens = tokenizeComparableText(left);
        var rightTokens = tokenizeComparableText(right);

        if (leftTokens.isEmpty() || rightTokens.isEmpty()) {
            return 0;
        }

        long intersection = leftTokens.stream()
                .filter(rightTokens::contains)
                .count();
        int union = leftTokens.size() + rightTokens.size() - (int) intersection;
        return union == 0 ? 0 : (double) intersection / union;
    }

    private Set<String> tokenizeComparableText(String value) {
        String normalized = normalizeText(value);
        if (normalized == null) {
            return Set.of();
        }

        return java.util.Arrays.stream(normalized.toLowerCase().split("[^\\p{L}\\p{N}]+"))
                .map(String::trim)
                .filter(token -> token.length() > 2)
                .collect(java.util.stream.Collectors.toSet());
    }

    private boolean isNearbyOrSameWard(Complaint complaint,
                                       Double latitude,
                                       Double longitude,
                                       Long wardId,
                                       double radiusKm) {
        if (latitude != null
                && longitude != null
                && complaint.getLatitude() != null
                && complaint.getLongitude() != null) {
            return distance(latitude, longitude, complaint.getLatitude(), complaint.getLongitude()) <= radiusKm;
        }

        return wardId != null && wardId.equals(complaint.getWardId());
    }

    private void validateWorkflowAction(Complaint complaint,
                                        ComplaintStatus currentStatus,
                                        ComplaintStatus targetStatus,
                                        AuthContext auth) {
        if (isLinearWorkflowStatus(currentStatus) || isLinearWorkflowStatus(targetStatus)) {
            validateLinearWorkflowAction(currentStatus, targetStatus, auth);
            return;
        }

        if (targetStatus == ComplaintStatus.ASSIGNED) {
            throw new IllegalArgumentException("Use the assign endpoint for complaint assignment");
        }

        if (targetStatus == ComplaintStatus.SLA_BREACHED) {
            throw new AccessDeniedException("SLA breach can only be marked by the system scheduler");
        }

        if (isBreachedComplaintLockedForRole(complaint, auth.role())) {
            throw new AccessDeniedException("SLA breached complaints are escalated to manager control");
        }

        if (targetStatus == ComplaintStatus.VERIFIED || targetStatus == ComplaintStatus.REJECTED) {
            ensureRole(auth.role(), REVIEW_ROLES, "Only manager or admin roles can review complaints");
            if (currentStatus == ComplaintStatus.RAISED) {
                return;
            }
            if (targetStatus == ComplaintStatus.VERIFIED
                    && currentStatus == ComplaintStatus.SLA_BREACHED
                    && canManageBreachedComplaint(auth.role())) {
                return;
            }
            if (currentStatus != ComplaintStatus.RAISED) {
                throw new InvalidStatusTransitionException(currentStatus.name(), targetStatus.name());
            }
        }

        if (isManagerControlledBreachedComplaint(complaint, auth.role())) {
            if (targetStatus == ComplaintStatus.IN_PROGRESS
                    || targetStatus == ComplaintStatus.RESOLVED
                    || targetStatus == ComplaintStatus.CLOSED
                    || targetStatus == ComplaintStatus.ESCALATED) {
                return;
            }
        }

        if (targetStatus == ComplaintStatus.IN_PROGRESS || targetStatus == ComplaintStatus.RESOLVED) {
            ensureRole(auth.role(), WORKER_ROLES, "Only worker roles can process assigned complaints");
            if (complaint.getAssignedOfficerId() == null || !complaint.getAssignedOfficerId().equals(auth.userId())) {
                throw new AccessDeniedException("Only the assigned worker can update this complaint");
            }
            return;
        }

        if (targetStatus == ComplaintStatus.CLOSED) {
            ensureRole(auth.role(), REVIEW_ROLES, "Only manager or admin roles can close complaints");
            if (currentStatus != ComplaintStatus.RESOLVED
                    && !(currentStatus == ComplaintStatus.SLA_BREACHED && canManageBreachedComplaint(auth.role()))) {
                throw new InvalidStatusTransitionException(currentStatus.name(), targetStatus.name());
            }
            return;
        }

        if (targetStatus == ComplaintStatus.ESCALATED) {
            ensureRole(auth.role(), ADMIN_MONITOR_ROLES, "Only admin roles can escalate complaints");
        }
    }

    private void validateLinearWorkflowAction(ComplaintStatus currentStatus,
                                              ComplaintStatus targetStatus,
                                              AuthContext auth) {
        if (targetStatus == ComplaintStatus.SUBMITTED) {
            throw new AccessDeniedException("Only citizens can submit complaints");
        }

        if (targetStatus == ComplaintStatus.IN_REVIEW) {
            ensureRole(auth.role(), MANAGER_ROLES, "Only manager can move complaint to in review");
            if (currentStatus != ComplaintStatus.SUBMITTED) {
                throw new InvalidStatusTransitionException(currentStatus.name(), targetStatus.name());
            }
            return;
        }

        if (targetStatus == ComplaintStatus.VERIFIED) {
            ensureRole(auth.role(), VERIFIER_ROLES, "Only verifier can mark complaint as verified");
            if (currentStatus != ComplaintStatus.IN_REVIEW) {
                throw new InvalidStatusTransitionException(currentStatus.name(), targetStatus.name());
            }
            return;
        }

        if (targetStatus == ComplaintStatus.APPROVED) {
            ensureRole(auth.role(), ADMIN_WORKFLOW_ROLES, "Only admin can approve complaints");
            if (currentStatus != ComplaintStatus.VERIFIED) {
                throw new InvalidStatusTransitionException(currentStatus.name(), targetStatus.name());
            }
            return;
        }

        if (targetStatus == ComplaintStatus.ISSUED) {
            ensureRole(auth.role(), ADMIN_WORKFLOW_ROLES, "Only admin can issue complaints");
            if (currentStatus != ComplaintStatus.APPROVED) {
                throw new InvalidStatusTransitionException(currentStatus.name(), targetStatus.name());
            }
            return;
        }

        if (targetStatus == ComplaintStatus.REJECTED) {
            ensureRole(auth.role(), ADMIN_WORKFLOW_ROLES, "Only admin can reject complaints");
            if (currentStatus == ComplaintStatus.ISSUED || currentStatus == ComplaintStatus.REJECTED) {
                throw new InvalidStatusTransitionException(currentStatus.name(), targetStatus.name());
            }
            return;
        }
    }

    private void ensureReadAccess(Complaint complaint) {
        AuthContext auth = requireAuthContext();
        if (isSupervisoryRole(auth.role())) {
            return;
        }
        if (complaint.getCitizenId().equals(auth.userId())) {
            return;
        }
        if (complaint.getAssignedOfficerId() != null && complaint.getAssignedOfficerId().equals(auth.userId())) {
            return;
        }
        throw new AccessDeniedException("You are not allowed to access this complaint");
    }

    private void ensureAssigneeRole(UserResponseDTO assignee) {
        if (assignee == null || assignee.getId() == null) {
            throw new IllegalArgumentException("Assignee not found");
        }
        if (!isWorkerRole(assignee.getRole())) {
            throw new IllegalArgumentException("Complaint can only be assigned to a worker-level account");
        }
    }

    private boolean isWorkerRole(String role) {
        return WORKER_ROLES.contains(normalizeRole(role));
    }

    private void validateRequestedActor(Long changedBy, Long authenticatedUserId) {
        if (changedBy != null && !changedBy.equals(authenticatedUserId)) {
            throw new AccessDeniedException("Acting user does not match the authenticated token");
        }
    }

    private void ensureActorMatches(Long authenticatedUserId, Long targetUserId) {
        if (!authenticatedUserId.equals(targetUserId)) {
            throw new AccessDeniedException("You can only act on your own complaint records");
        }
    }

    private void ensureRole(String role, Set<String> allowedRoles, String message) {
        if (!allowedRoles.contains(normalizeRole(role))) {
            throw new AccessDeniedException(message);
        }
    }

    private boolean isSupervisoryRole(String role) {
        return REVIEW_ROLES.contains(normalizeRole(role))
                || ADMIN_MONITOR_ROLES.contains(normalizeRole(role));
    }

    private AuthContext requireAuthContext() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getPrincipal() == null) {
            throw new AccessDeniedException("Authentication is required");
        }

        String principal = String.valueOf(authentication.getPrincipal());
        try {
            Long userId = Long.parseLong(principal);
            String role = authentication.getAuthorities().stream()
                    .map(grantedAuthority -> grantedAuthority.getAuthority())
                    .filter(authority -> authority.startsWith("ROLE_"))
                    .map(authority -> authority.substring(5))
                    .findFirst()
                    .orElse("");
            return new AuthContext(userId, role);
        } catch (NumberFormatException ex) {
            throw new AccessDeniedException("Invalid authenticated user context");
        }
    }

    private String normalizeText(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private boolean hasText(String value) {
        return normalizeText(value) != null;
    }

    private String normalizeRole(String role) {
        return role == null ? "" : role.trim().toUpperCase();
    }

    private ComplaintCategory resolveCategory(ComplaintCategory requestedCategory, String predictedCategory) {
        ComplaintCategory normalizedRequested = requestedCategory;
        ComplaintCategory normalizedPredicted = normalizeCategory(predictedCategory);

        if (normalizedPredicted != null
                && (normalizedRequested == null || normalizedRequested == ComplaintCategory.OTHER)) {
            return normalizedPredicted;
        }

        if (normalizedRequested != null) {
            return normalizedRequested;
        }

        if (normalizedPredicted != null) {
            return normalizedPredicted;
        }

        return ComplaintCategory.OTHER;
    }

    private String resolveCategorySource(ComplaintCategory requestedCategory, ComplaintCategory finalCategory) {
        if (requestedCategory == null) {
            return "AI";
        }
        if (requestedCategory == ComplaintCategory.OTHER
                && requestedCategory != finalCategory) {
            return "AI";
        }
        return "USER";
    }

    private String resolvePriority(ComplaintPriority requestedPriority, String aiPriority) {
        String normalizedRequested = normalizePriority(requestedPriority);
        if (normalizedRequested != null) {
            return normalizedRequested;
        }

        String finalPriority;

        try {
            if (aiPriority == null || aiPriority.isBlank()) {
                finalPriority = "MEDIUM";
            } else {
                finalPriority = aiPriority.trim().toUpperCase();
                if (ComplaintPriority.fromValue(finalPriority) == null) {
                    throw new IllegalArgumentException("Unsupported priority: " + aiPriority);
                }
            }
        } catch (Exception e) {
            log.error("Invalid priority from AI: {}", aiPriority);
            finalPriority = "MEDIUM";
        }

        return finalPriority;
    }

    private ComplaintRequestDTO validateAndNormalizeCreateRequest(ComplaintRequestDTO request) {
        if (request == null) {
            throw new IllegalArgumentException("Complaint request body is required");
        }

        ComplaintRequestDTO normalized = new ComplaintRequestDTO();
        normalized.setTitle(requireText(request.getTitle(), "title"));
        normalized.setDescription(requireText(request.getDescription(), "description"));
        if (request.getCategory() == null) {
            log.warn("Complaint create failed: invalid category value={}", request.getCategory());
            throw new IllegalArgumentException("Invalid category. Allowed values: " +
                    Arrays.stream(ComplaintCategory.values()).map(Enum::name).collect(Collectors.joining(", ")));
        }
        normalized.setCategory(request.getCategory());

        if (request.getPriority() == null) {
            log.warn("Complaint create failed: invalid priority value={}", request.getPriority());
            throw new IllegalArgumentException("Invalid priority. Allowed values: " +
                    Arrays.stream(ComplaintPriority.values()).map(Enum::name).collect(Collectors.joining(", ")));
        }
        normalized.setPriority(request.getPriority());

        if (request.getLatitude() == null || request.getLongitude() == null) {
            log.warn("Complaint create failed: invalid location latitude={} longitude={}", request.getLatitude(), request.getLongitude());
            throw new IllegalArgumentException("Latitude and longitude are required");
        }
        if (Double.isNaN(request.getLatitude()) || Double.isNaN(request.getLongitude())) {
            log.warn("Complaint create failed: non-numeric location latitude={} longitude={}", request.getLatitude(), request.getLongitude());
            throw new IllegalArgumentException("Latitude and longitude must be valid numbers");
        }
        if (request.getLatitude() < -90 || request.getLatitude() > 90) {
            log.warn("Complaint create failed: latitude out of range latitude={}", request.getLatitude());
            throw new IllegalArgumentException("Latitude must be between -90 and 90");
        }
        if (request.getLongitude() < -180 || request.getLongitude() > 180) {
            log.warn("Complaint create failed: longitude out of range longitude={}", request.getLongitude());
            throw new IllegalArgumentException("Longitude must be between -180 and 180");
        }
        normalized.setLatitude(request.getLatitude());
        normalized.setLongitude(request.getLongitude());
        if (request.getCitizenId() == null || request.getCitizenId() <= 0) {
            log.warn("Complaint create failed: invalid citizenId={}", request.getCitizenId());
            throw new IllegalArgumentException("Citizen ID is required");
        }
        normalized.setCitizenId(request.getCitizenId());

        return normalized;
    }

    private String requireText(String value, String fieldName) {
        String normalized = normalizeText(value);
        if (normalized == null) {
            throw new IllegalArgumentException(fieldName + " is required");
        }
        return normalized;
    }

    private ComplaintCategory normalizeCategory(String value) {
        return ComplaintCategory.fromValue(value);
    }

    private String toStoredCategory(ComplaintCategory category) {
        if (category == null) {
            return null;
        }

        return switch (category) {
            case WATER_SUPPLY -> "Water Supply";
            case ROAD_DAMAGE -> "Road Damage";
            case STREET_LIGHT -> "Street Light";
            case GARBAGE -> "Garbage";
            case DRAINAGE -> "Drainage";
            case PUBLIC_SAFETY -> "Public Safety";
            case OTHER -> "Other";
        };
    }

    private String toApiCategory(String storedCategory) {
        ComplaintCategory normalized = normalizeCategory(storedCategory);
        return normalized != null ? normalized.name() : normalizeText(storedCategory);
    }

    private String normalizePriority(ComplaintPriority value) {
        if (value == null) {
            return null;
        }
        return value.name();
    }

    private void validateCitizenMapping(Long requestedCitizenId, Long authenticatedCitizenId) {
        if (requestedCitizenId == null || requestedCitizenId <= 0) {
            log.warn("Complaint create failed: invalid citizenId={}", requestedCitizenId);
            throw new IllegalArgumentException("Citizen ID is required");
        }
        if (!requestedCitizenId.equals(authenticatedCitizenId)) {
            log.warn("Complaint create failed: citizen mapping mismatch payloadCitizenId={} authCitizenId={}",
                    requestedCitizenId, authenticatedCitizenId);
            throw new IllegalArgumentException("Citizen ID does not match the authenticated user");
        }
    }

    private String resolveWardName(Long wardId) {
        if (wardId == null) {
            return null;
        }

        try {
            var location = masterFeignClient.getFullLocation(wardId);
            return location != null ? location.getWardName() : "Ward " + wardId;
        } catch (Exception ignored) {
            return "Ward " + wardId;
        }
    }

    private double distance(double lat1, double lon1, double lat2, double lon2) {
        final int earthRadiusKm = 6371;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private void logStatusChange(Long complaintId,
                                 ComplaintStatus oldStatus,
                                 ComplaintStatus newStatus,
                                 Long changedBy,
                                 String remarks) {
        ComplaintStatusHistory history = new ComplaintStatusHistory();
        history.setComplaintId(complaintId);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setChangedAt(LocalDateTime.now());
        history.setChangedBy(changedBy);
        history.setRemarks(remarks);
        historyRepository.save(history);
    }

    private Complaint normalizeBreachedComplaintIfNeeded(Complaint complaint) {
        if (!needsEscalationBackfill(complaint)) {
            return complaint;
        }

        applySlaBreachedEscalationState(complaint);
        complaint.setUpdatedAt(LocalDateTime.now());
        return complaintRepository.save(complaint);
    }

    private boolean needsEscalationBackfill(Complaint complaint) {
        return complaint != null
                && complaint.getStatus() == ComplaintStatus.SLA_BREACHED
                && complaint.getEscalatedAt() == null;
    }

    private void applySlaBreachedEscalationState(Complaint complaint) {
        if (complaint.getEscalatedAt() == null) {
            complaint.setEscalatedAt(LocalDateTime.now());
        }
        if (complaint.getEscalatedById() == null) {
            complaint.setEscalatedById(SYSTEM_USER_ID);
        }
    }

    private boolean isBreachedComplaint(Complaint complaint) {
        return complaint != null && complaint.getStatus() == ComplaintStatus.SLA_BREACHED;
    }

    private boolean canManageBreachedComplaint(String role) {
        return BREACH_MANAGER_ROLES.contains(normalizeRole(role));
    }

    private boolean isManagerControlledBreachedComplaint(Complaint complaint, String role) {
        return isBreachedComplaint(complaint) && canManageBreachedComplaint(role);
    }

    private boolean isBreachedComplaintLockedForRole(Complaint complaint, String role) {
        return isBreachedComplaint(complaint) && !canManageBreachedComplaint(role);
    }

    private boolean canAssignForRole(Complaint complaint, String role) {
        if (complaint == null) {
            return false;
        }

        if (isLinearWorkflowStatus(complaint.getStatus())) {
            return false;
        }

        if (isManagerControlledBreachedComplaint(complaint, role)) {
            return true;
        }

        if (complaint.getStatus() == ComplaintStatus.VERIFIED || complaint.getStatus() == ComplaintStatus.ESCALATED) {
            return REVIEW_ROLES.contains(normalizeRole(role));
        }

        return false;
    }

    private boolean canChangeStatusForRole(Complaint complaint, String role) {
        if (complaint == null) {
            return false;
        }

        ComplaintStatus status = complaint.getStatus();
        String normalizedRole = normalizeRole(role);

        if (isLinearWorkflowStatus(status)) {
            if (status == ComplaintStatus.SUBMITTED) {
                return MANAGER_ROLES.contains(normalizedRole);
            }
            if (status == ComplaintStatus.IN_REVIEW) {
                return VERIFIER_ROLES.contains(normalizedRole);
            }
            if (status == ComplaintStatus.VERIFIED || status == ComplaintStatus.APPROVED) {
                return ADMIN_WORKFLOW_ROLES.contains(normalizedRole);
            }
            return false;
        }

        if (isManagerControlledBreachedComplaint(complaint, role)) {
            return true;
        }

        if (complaint.getStatus() == ComplaintStatus.RAISED || complaint.getStatus() == ComplaintStatus.RESOLVED) {
            return REVIEW_ROLES.contains(normalizeRole(role));
        }

        return false;
    }

    private String resolveWorkflowBlockReason(Complaint complaint, String role) {
        if (complaint == null) {
            return null;
        }

        if (isLinearWorkflowStatus(complaint.getStatus()) && canChangeStatusForRole(complaint, role)) {
            return null;
        }

        if (isLinearWorkflowStatus(complaint.getStatus())) {
            return "You do not have permission for the next workflow step.";
        }

        if (isBreachedComplaint(complaint)) {
            return canManageBreachedComplaint(role)
                    ? null
                    : "SLA breach escalates the complaint to manager control.";
        }

        if (canAssignForRole(complaint, role) || canChangeStatusForRole(complaint, role)) {
            return null;
        }

        return "Assignment is available after manager review or after escalation.";
    }

    private ComplaintResponseDTO mapToResponse(Complaint complaint) {
        ComplaintResponseDTO response = new ComplaintResponseDTO();
        complaint = normalizeBreachedComplaintIfNeeded(complaint);
        response.setId(complaint.getId());
        response.setTitle(complaint.getTitle());
        response.setDescription(complaint.getDescription());
        response.setCategory(toApiCategory(complaint.getCategory()));
        response.setCategorySource(complaint.getCategorySource());
        response.setAiPredictedCategory(toApiCategory(complaint.getAiPredictedCategory()));
        response.setAiConfidence(complaint.getAiConfidence());
        response.setAiSummary(complaint.getAiSummary());
        response.setAiModel(complaint.getAiModel());
        if (canViewPriority()) {
            response.setPriority(complaint.getPriority());
        } else {
            response.setPriority(null);
            response.setPriorityConfidence(null);
        }
        response.setStatus(complaint.getStatus());
        response.setWardId(complaint.getWardId());
        response.setVillageId(complaint.getVillageId());
        response.setCitizenId(complaint.getCitizenId());
        response.setAssignedOfficerId(complaint.getAssignedOfficerId());
        response.setReviewedById(complaint.getReviewedById());
        response.setAssignedById(complaint.getAssignedById());
        response.setClosedById(complaint.getClosedById());
        response.setEscalatedById(complaint.getEscalatedById());
        response.setCreatedAt(complaint.getCreatedAt());
        response.setUpdatedAt(complaint.getUpdatedAt());
        response.setSlaDeadline(complaint.getSlaDeadline());
        response.setResolvedAt(complaint.getResolvedAt());
        response.setEscalatedAt(complaint.getEscalatedAt());
        response.setAiProcessedAt(complaint.getAiProcessedAt());
        response.setDuplicate(complaint.isDuplicate());
        response.setFake(complaint.isFake());
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String role = "";
        if (authentication != null) {
            role = authentication.getAuthorities().stream()
                    .map(grantedAuthority -> grantedAuthority.getAuthority())
                    .filter(authority -> authority.startsWith("ROLE_"))
                    .map(authority -> authority.substring(5))
                    .findFirst()
                    .orElse("");
        }
        response.setCanAssign(canAssignForRole(complaint, role));
        response.setCanChangeStatus(canChangeStatusForRole(complaint, role));
        response.setBlockReason(resolveWorkflowBlockReason(complaint, role));
        response.setImageUrl(complaint.getImageUrl());
        response.setResolutionImageUrl(complaint.getResolutionImageUrl());
        response.setLatitude(complaint.getLatitude());
        response.setLongitude(complaint.getLongitude());
        response.setText(complaint.getDescription());
        response.setSummary(complaint.getAiSummary());

        try {
            var location = masterFeignClient.getFullLocation(complaint.getWardId());
            if (location != null) {
                response.setWardName(location.getWardName());
                response.setVillageName(location.getVillageName());
                response.setDistrictName(location.getDistrictName());
            }
        } catch (Exception ignored) {
        }

        return response;
    }

    private record AuthContext(Long userId, String role) {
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
                .map(this::normalizeRole)
                .anyMatch(PRIORITY_VIEW_ROLES::contains);
    }
}
