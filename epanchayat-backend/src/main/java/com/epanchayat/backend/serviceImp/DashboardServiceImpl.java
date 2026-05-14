package com.epanchayat.backend.serviceImp;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Locale;

import org.springframework.stereotype.Service;

import com.epanchayat.backend.dto.CertificateDashboardCountsResponse;
import com.epanchayat.backend.dto.ComplaintDTO;
import com.epanchayat.backend.dto.DashboardChartItemResponse;
import com.epanchayat.backend.dto.DashboardComplaintCountsResponse;
import com.epanchayat.backend.dto.DashboardResponse;
import com.epanchayat.backend.enums.CertificateStatus;
import com.epanchayat.backend.feign.ComplaintFeignClient;
import com.epanchayat.backend.repository.CertificateApplicationRepository;
import com.epanchayat.backend.service.DashboardService;

@Service
public class DashboardServiceImpl implements DashboardService {
    private static final int ADMIN_COMPLAINT_FETCH_SIZE = 10000;
    private static final List<String> ACTIVE_CASE_STATUSES = List.of("RAISED", "IN PROGRESS");


    private final ComplaintFeignClient complaintFeignClient;
    private final CertificateApplicationRepository certificateApplicationRepository;

    public DashboardServiceImpl(
            ComplaintFeignClient complaintFeignClient,
            CertificateApplicationRepository certificateApplicationRepository) {
        this.complaintFeignClient = complaintFeignClient;
        this.certificateApplicationRepository = certificateApplicationRepository;
    }

    @Override
    public DashboardResponse getSummary() {
        List<ComplaintDTO> complaints = complaintFeignClient.getAllComplaints(0, ADMIN_COMPLAINT_FETCH_SIZE).getContent();
        return buildDashboardResponse(complaints);
    }

    @Override
    public DashboardResponse getCitizenDashboard(Long userId) {
        List<ComplaintDTO> complaints = complaintFeignClient.getUserComplaints(String.valueOf(userId));
        return buildDashboardResponse(complaints);
    }

    @Override
    public DashboardResponse getOfficerDashboard(Long officerId) {
        List<ComplaintDTO> complaints = complaintFeignClient.getOfficerComplaints(officerId);
        return buildDashboardResponse(complaints);
    }

    @Override
    public DashboardResponse getAdminDashboard() {
        List<ComplaintDTO> complaints = complaintFeignClient.getAllComplaints(0, ADMIN_COMPLAINT_FETCH_SIZE).getContent();
        return buildDashboardResponse(complaints);
    }

    private DashboardResponse buildDashboardResponse(List<ComplaintDTO> complaints) {
        DashboardResponse response = new DashboardResponse();
        DashboardComplaintCountsResponse complaintCounts = buildComplaintCounts(complaints);
        CertificateDashboardCountsResponse certificateCounts = buildCertificateCounts();
        List<DashboardChartItemResponse> wardStats = buildWardChart(complaints);
        List<DashboardChartItemResponse> complaintStatusDistribution = buildStatusChart(complaints);
        List<DashboardChartItemResponse> certificateStatusDistribution = buildCertificateStatusChart(certificateCounts);

        response.setComplaintCounts(complaintCounts);
        response.setActiveCases(complaintCounts.getProgress());
        response.setSlaBreached(countStatus(complaints, "SLA BREACHED"));
        response.setCertificateCounts(certificateCounts);
        response.setTotalCertificates(certificateCounts.getTotal());
        response.setPendingCertificates(certificateCounts.getPending());
        response.setVerifiedCertificates(certificateCounts.getVerified());
        response.setApprovedCertificates(certificateCounts.getApproved());
        response.setIssuedCertificates(certificateCounts.getIssued());
        response.setRecentComplaints(sortRecentComplaints(complaints));
        response.setRecentCertificates(certificateApplicationRepository.findTop5ByOrderByAppliedDateDescIdDesc());
        response.setComplaintsPerWard(wardStats);
        response.setComplaintStatusDistribution(complaintStatusDistribution);
        response.setCertificateStatusDistribution(certificateStatusDistribution);
        response.setWardStats(wardStats);
        response.setStatusDistribution(certificateStatusDistribution);
        return response;
    }

    private CertificateDashboardCountsResponse buildCertificateCounts() {
        CertificateDashboardCountsResponse counts = new CertificateDashboardCountsResponse();
        counts.setTotal(certificateApplicationRepository.count());
        counts.setPending(certificateApplicationRepository.countByStatus(CertificateStatus.PENDING));
        counts.setVerified(certificateApplicationRepository.countByStatus(CertificateStatus.VERIFIED));
        counts.setApproved(certificateApplicationRepository.countByStatus(CertificateStatus.APPROVED));
        counts.setIssued(certificateApplicationRepository.countByStatus(CertificateStatus.ISSUED));
        counts.setRejected(certificateApplicationRepository.countByStatus(CertificateStatus.REJECTED));
        return counts;
    }

    private List<DashboardChartItemResponse> buildCertificateStatusChart(CertificateDashboardCountsResponse counts) {
        return List.of(
                new DashboardChartItemResponse("Pending", counts.getPending()),
                new DashboardChartItemResponse("Verified", counts.getVerified()),
                new DashboardChartItemResponse("Approved", counts.getApproved()),
                new DashboardChartItemResponse("Issued", counts.getIssued()))
                .stream()
                .filter(item -> item.getValue() > 0)
                .toList();
    }

    private DashboardComplaintCountsResponse buildComplaintCounts(List<ComplaintDTO> complaints) {
        DashboardComplaintCountsResponse counts = new DashboardComplaintCountsResponse();
        counts.setTotal(complaints.size());
        counts.setRaised(countStatus(complaints, "RAISED"));
        counts.setProgress(countStatuses(complaints, ACTIVE_CASE_STATUSES));
        counts.setResolved(complaints.stream()
                .filter(item -> "RESOLVED".equals(normalizeStatus(item.getStatus())))
                .count());
        return counts;
    }

    private List<ComplaintDTO> sortRecentComplaints(List<ComplaintDTO> complaints) {
        return complaints.stream()
                .sorted(Comparator.comparing(ComplaintDTO::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .toList();
    }

    private List<DashboardChartItemResponse> buildWardChart(List<ComplaintDTO> complaints) {
        Map<String, Long> grouped = complaints.stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        item -> item.getWardName() != null && !item.getWardName().isBlank()
                                ? item.getWardName()
                                : item.getWardId() != null ? "Ward " + item.getWardId() : "Unassigned",
                        LinkedHashMap::new,
                        java.util.stream.Collectors.counting()));

        return grouped.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(6)
                .map(entry -> new DashboardChartItemResponse(entry.getKey(), entry.getValue()))
                .toList();
    }

    private List<DashboardChartItemResponse> buildStatusChart(List<ComplaintDTO> complaints) {
        List<String> statuses = List.of("RAISED", "IN PROGRESS", "SLA BREACHED", "RESOLVED", "REJECTED");
        return statuses.stream()
                .map(status -> new DashboardChartItemResponse(
                        formatStatusLabel(status),
                        countStatus(complaints, status)))
                .filter(item -> item.getValue() > 0)
                .toList();
    }

    private long countStatuses(List<ComplaintDTO> complaints, List<String> statuses) {
        return complaints.stream()
                .map(ComplaintDTO::getStatus)
                .map(this::normalizeStatus)
                .filter(statuses::contains)
                .count();
    }

    private long countStatus(List<ComplaintDTO> complaints, String status) {
        return countStatuses(complaints, List.of(status));
    }

    private String normalizeStatus(String status) {
        if (status == null) {
            return "";
        }

        return status.trim()
                .replace('_', ' ')
                .replace('-', ' ')
                .replaceAll("\\s+", " ")
                .toUpperCase(Locale.ROOT);
    }

    private String formatStatusLabel(String value) {
        return switch (value) {
            case "IN PROGRESS" -> "In Progress";
            case "SLA BREACHED" -> "SLA Breached";
            case "RAISED" -> "Raised";
            case "RESOLVED" -> "Resolved";
            case "REJECTED" -> "Rejected";
            default -> value;
        };
    }
}
