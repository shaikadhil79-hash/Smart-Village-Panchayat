package com.epanchayat.backend.dto;

import java.util.List;

import com.epanchayat.backend.entity.CertificateApplication;

public class DashboardResponse {

    private DashboardComplaintCountsResponse complaintCounts;
    private long activeCases;
    private long slaBreached;
    private CertificateDashboardCountsResponse certificateCounts;
    private long totalCertificates;
    private long pendingCertificates;
    private long verifiedCertificates;
    private long approvedCertificates;
    private long issuedCertificates;
    private List<ComplaintDTO> recentComplaints;
    private List<CertificateApplication> recentCertificates;
    private List<DashboardChartItemResponse> complaintsPerWard;
    private List<DashboardChartItemResponse> complaintStatusDistribution;
    private List<DashboardChartItemResponse> certificateStatusDistribution;
    private List<DashboardChartItemResponse> wardStats;
    private List<DashboardChartItemResponse> statusDistribution;

    public DashboardComplaintCountsResponse getComplaintCounts() {
        return complaintCounts;
    }

    public void setComplaintCounts(DashboardComplaintCountsResponse complaintCounts) {
        this.complaintCounts = complaintCounts;
    }

    public long getActiveCases() {
        return activeCases;
    }

    public void setActiveCases(long activeCases) {
        this.activeCases = activeCases;
    }

    public long getSlaBreached() {
        return slaBreached;
    }

    public void setSlaBreached(long slaBreached) {
        this.slaBreached = slaBreached;
    }

    public CertificateDashboardCountsResponse getCertificateCounts() {
        return certificateCounts;
    }

    public void setCertificateCounts(CertificateDashboardCountsResponse certificateCounts) {
        this.certificateCounts = certificateCounts;
    }

    public long getTotalCertificates() {
        return totalCertificates;
    }

    public void setTotalCertificates(long totalCertificates) {
        this.totalCertificates = totalCertificates;
    }

    public long getPendingCertificates() {
        return pendingCertificates;
    }

    public void setPendingCertificates(long pendingCertificates) {
        this.pendingCertificates = pendingCertificates;
    }

    public long getVerifiedCertificates() {
        return verifiedCertificates;
    }

    public void setVerifiedCertificates(long verifiedCertificates) {
        this.verifiedCertificates = verifiedCertificates;
    }

    public long getApprovedCertificates() {
        return approvedCertificates;
    }

    public void setApprovedCertificates(long approvedCertificates) {
        this.approvedCertificates = approvedCertificates;
    }

    public long getIssuedCertificates() {
        return issuedCertificates;
    }

    public void setIssuedCertificates(long issuedCertificates) {
        this.issuedCertificates = issuedCertificates;
    }

    public List<ComplaintDTO> getRecentComplaints() {
        return recentComplaints;
    }

    public void setRecentComplaints(List<ComplaintDTO> recentComplaints) {
        this.recentComplaints = recentComplaints;
    }

    public List<CertificateApplication> getRecentCertificates() {
        return recentCertificates;
    }

    public void setRecentCertificates(List<CertificateApplication> recentCertificates) {
        this.recentCertificates = recentCertificates;
    }

    public List<DashboardChartItemResponse> getComplaintsPerWard() {
        return complaintsPerWard;
    }

    public void setComplaintsPerWard(List<DashboardChartItemResponse> complaintsPerWard) {
        this.complaintsPerWard = complaintsPerWard;
    }

    public List<DashboardChartItemResponse> getComplaintStatusDistribution() {
        return complaintStatusDistribution;
    }

    public void setComplaintStatusDistribution(List<DashboardChartItemResponse> complaintStatusDistribution) {
        this.complaintStatusDistribution = complaintStatusDistribution;
    }

    public List<DashboardChartItemResponse> getCertificateStatusDistribution() {
        return certificateStatusDistribution;
    }

    public void setCertificateStatusDistribution(List<DashboardChartItemResponse> certificateStatusDistribution) {
        this.certificateStatusDistribution = certificateStatusDistribution;
    }

    public List<DashboardChartItemResponse> getWardStats() {
        return wardStats;
    }

    public void setWardStats(List<DashboardChartItemResponse> wardStats) {
        this.wardStats = wardStats;
    }

    public List<DashboardChartItemResponse> getStatusDistribution() {
        return statusDistribution;
    }

    public void setStatusDistribution(List<DashboardChartItemResponse> statusDistribution) {
        this.statusDistribution = statusDistribution;
    }
}
