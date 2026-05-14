package com.panchayat.smartvillage.dto;

import jakarta.validation.constraints.*;

public class ComplaintRequestDTO {

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 255, message = "Title must be between 5 and 255 characters")
    private String title;

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
    private String description;

    @NotNull(message = "Category is required")
    private ComplaintCategory category;

    @NotNull(message = "Priority is required")
    private ComplaintPriority priority;

//    // 🔥 FIXED (wardId instead of wardNumber)
//    @NotNull(message = "Ward ID is required")
//    private Long wardId;

    @NotNull(message = "Latitude is required")
    @DecimalMin(value = "-90.0", message = "Invalid latitude")
    @DecimalMax(value = "90.0", message = "Invalid latitude")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    @DecimalMin(value = "-180.0", message = "Invalid longitude")
    @DecimalMax(value = "180.0", message = "Invalid longitude")
    private Double longitude;

    @NotNull(message = "Citizen ID is required")
    private Long citizenId;

   
    // ================= GETTERS & SETTERS =================

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ComplaintCategory getCategory() {
        return category;
    }

    public void setCategory(ComplaintCategory category) {
        this.category = category;
    }

    public ComplaintPriority getPriority() {
        return priority;
    }

    public void setPriority(ComplaintPriority priority) {
        this.priority = priority;
    }
//
//    public Long getWardId() {
//        return wardId;
//    }
//
//    public void setWardId(Long wardId) {
//        this.wardId = wardId;
//    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public Long getCitizenId() {
        return citizenId;
    }

    public void setCitizenId(Long citizenId) {
        this.citizenId = citizenId;
    }

    @Override
    public String toString() {
        return "ComplaintRequestDTO{" +
                "title='" + title + '\'' +
                ", descriptionLength=" + (description != null ? description.length() : 0) +
                ", category=" + category +
                ", priority=" + priority +
                ", latitude=" + latitude +
                ", longitude=" + longitude +
                ", citizenId=" + citizenId +
                '}';
    }
}
