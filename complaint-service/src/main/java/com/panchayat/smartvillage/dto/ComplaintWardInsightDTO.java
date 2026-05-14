package com.panchayat.smartvillage.dto;

public class ComplaintWardInsightDTO {

    private Long wardId;
    private String wardName;
    private long count;

    public ComplaintWardInsightDTO() {
    }

    public ComplaintWardInsightDTO(Long wardId, String wardName, long count) {
        this.wardId = wardId;
        this.wardName = wardName;
        this.count = count;
    }

    public Long getWardId() {
        return wardId;
    }

    public void setWardId(Long wardId) {
        this.wardId = wardId;
    }

    public String getWardName() {
        return wardName;
    }

    public void setWardName(String wardName) {
        this.wardName = wardName;
    }

    public long getCount() {
        return count;
    }

    public void setCount(long count) {
        this.count = count;
    }
}
