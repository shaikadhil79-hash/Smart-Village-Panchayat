package com.panchayat.smartvillage.dto;

import java.util.ArrayList;
import java.util.List;

public class ComplaintIntelligenceSummaryDTO {

    private long totalActiveComplaints;
    private long slaBreachedCount;
    private long overdueOpenCount;
    private ComplaintWardInsightDTO hotspotWard;
    private List<ComplaintWardInsightDTO> complaintsByWard = new ArrayList<>();

    public long getTotalActiveComplaints() {
        return totalActiveComplaints;
    }

    public void setTotalActiveComplaints(long totalActiveComplaints) {
        this.totalActiveComplaints = totalActiveComplaints;
    }

    public long getSlaBreachedCount() {
        return slaBreachedCount;
    }

    public void setSlaBreachedCount(long slaBreachedCount) {
        this.slaBreachedCount = slaBreachedCount;
    }

    public long getOverdueOpenCount() {
        return overdueOpenCount;
    }

    public void setOverdueOpenCount(long overdueOpenCount) {
        this.overdueOpenCount = overdueOpenCount;
    }

    public ComplaintWardInsightDTO getHotspotWard() {
        return hotspotWard;
    }

    public void setHotspotWard(ComplaintWardInsightDTO hotspotWard) {
        this.hotspotWard = hotspotWard;
    }

    public List<ComplaintWardInsightDTO> getComplaintsByWard() {
        return complaintsByWard;
    }

    public void setComplaintsByWard(List<ComplaintWardInsightDTO> complaintsByWard) {
        this.complaintsByWard = complaintsByWard;
    }
}
