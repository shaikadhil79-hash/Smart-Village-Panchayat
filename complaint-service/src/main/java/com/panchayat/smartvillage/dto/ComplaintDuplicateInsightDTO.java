package com.panchayat.smartvillage.dto;

import java.util.ArrayList;
import java.util.List;

public class ComplaintDuplicateInsightDTO {

    private boolean duplicateLikely;
    private String category;
    private Double radiusKm;
    private Long wardId;
    private String wardName;
    private long nearbyMatchCount;
    private List<ComplaintResponseDTO> nearbyMatches = new ArrayList<>();

    public boolean isDuplicateLikely() {
        return duplicateLikely;
    }

    public void setDuplicateLikely(boolean duplicateLikely) {
        this.duplicateLikely = duplicateLikely;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Double getRadiusKm() {
        return radiusKm;
    }

    public void setRadiusKm(Double radiusKm) {
        this.radiusKm = radiusKm;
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

    public long getNearbyMatchCount() {
        return nearbyMatchCount;
    }

    public void setNearbyMatchCount(long nearbyMatchCount) {
        this.nearbyMatchCount = nearbyMatchCount;
    }

    public List<ComplaintResponseDTO> getNearbyMatches() {
        return nearbyMatches;
    }

    public void setNearbyMatches(List<ComplaintResponseDTO> nearbyMatches) {
        this.nearbyMatches = nearbyMatches;
    }
}
