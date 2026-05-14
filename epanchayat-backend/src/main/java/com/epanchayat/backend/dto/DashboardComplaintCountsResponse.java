package com.epanchayat.backend.dto;

public class DashboardComplaintCountsResponse {

    private long total;
    private long raised;
    private long progress;
    private long resolved;

    public long getTotal() {
        return total;
    }

    public void setTotal(long total) {
        this.total = total;
    }

    public long getRaised() {
        return raised;
    }

    public void setRaised(long raised) {
        this.raised = raised;
    }

    public long getProgress() {
        return progress;
    }

    public void setProgress(long progress) {
        this.progress = progress;
    }

    public long getResolved() {
        return resolved;
    }

    public void setResolved(long resolved) {
        this.resolved = resolved;
    }
}
