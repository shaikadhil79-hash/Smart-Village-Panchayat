package com.panchayat.smartvillage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "complaints",
        indexes = {
                @Index(name = "idx_citizen", columnList = "citizen_id"),
                @Index(name = "idx_status", columnList = "status"),
                @Index(name = "idx_ward", columnList = "ward_id"), // ✅ FIXED
                @Index(name = "idx_created", columnList = "created_at")
        })
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 🔒 Optimistic locking
    @Version
    @Column(nullable = false)
    private Long version;

    @Column(nullable = false)
    private String title;

    @Column(length = 2000, nullable = false)
    private String description;

    @Column(nullable = false)
    private String category;

    @Column(name = "category_source")
    private String categorySource;

    @Column(name = "ai_predicted_category")
    private String aiPredictedCategory;

    @Column(name = "ai_confidence")
    private Double aiConfidence;

    @Column(name = "ai_summary", length = 2000)
    private String aiSummary;

    @Column(name = "ai_model")
    private String aiModel;

    @Column(name = "ai_processed_at")
    private LocalDateTime aiProcessedAt;

    @Column(name = "priority", length = 50)
    private String priority;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ComplaintStatus status;

    // 🔥 FIXED LOCATION (IMPORTANT)
    @Column(name = "ward_id", nullable = false)
    private Long wardId;

    // ✅ OPTIONAL (future use)
    @Column(name = "village_id")
    private Long villageId;

    private Double latitude;
    private Double longitude;

    private String imageUrl;
    private String resolutionImageUrl;

    @Column(name = "citizen_id",  nullable = false)
    private Long citizenId;

    @Column(name = "assigned_officer_id")
    private Long assignedOfficerId;

    @Column(name = "reviewed_by_id")
    private Long reviewedById;

    @Column(name = "assigned_by_id")
    private Long assignedById;

    @Column(name = "closed_by_id")
    private Long closedById;

    @Column(name = "escalated_by_id")
    private Long escalatedById;

    @Column(nullable = false)
    private boolean duplicate;

    @Column(nullable = false)
    private boolean fake;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;

    @Column(name = "escalated_at")
    private LocalDateTime escalatedAt;

    @Column(name = "sla_deadline")
    private LocalDateTime slaDeadline;

    @Column(nullable = false)
    private boolean active;

    // ================= GETTERS & SETTERS =================

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getVersion() { return version; }
    public void setVersion(Long version) { this.version = version; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getCategorySource() { return categorySource; }
    public void setCategorySource(String categorySource) { this.categorySource = categorySource; }

    public String getAiPredictedCategory() { return aiPredictedCategory; }
    public void setAiPredictedCategory(String aiPredictedCategory) { this.aiPredictedCategory = aiPredictedCategory; }

    public Double getAiConfidence() { return aiConfidence; }
    public void setAiConfidence(Double aiConfidence) { this.aiConfidence = aiConfidence; }

    public String getAiSummary() { return aiSummary; }
    public void setAiSummary(String aiSummary) { this.aiSummary = aiSummary; }

    public String getAiModel() { return aiModel; }
    public void setAiModel(String aiModel) { this.aiModel = aiModel; }

    public LocalDateTime getAiProcessedAt() { return aiProcessedAt; }
    public void setAiProcessedAt(LocalDateTime aiProcessedAt) { this.aiProcessedAt = aiProcessedAt; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public ComplaintStatus getStatus() { return status; }
    public void setStatus(ComplaintStatus status) { this.status = status; }

    public Long getWardId() { return wardId; }
    public void setWardId(Long wardId) { this.wardId = wardId; }

    public Long getVillageId() { return villageId; }
    public void setVillageId(Long villageId) { this.villageId = villageId; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getResolutionImageUrl() { return resolutionImageUrl; }
    public void setResolutionImageUrl(String resolutionImageUrl) { this.resolutionImageUrl = resolutionImageUrl; }

    public Long getCitizenId() { return citizenId; }
    public void setCitizenId(Long citizenId) { this.citizenId = citizenId; }

    public Long getAssignedOfficerId() { return assignedOfficerId; }
    public void setAssignedOfficerId(Long assignedOfficerId) { this.assignedOfficerId = assignedOfficerId; }

    public Long getReviewedById() { return reviewedById; }
    public void setReviewedById(Long reviewedById) { this.reviewedById = reviewedById; }

    public Long getAssignedById() { return assignedById; }
    public void setAssignedById(Long assignedById) { this.assignedById = assignedById; }

    public Long getClosedById() { return closedById; }
    public void setClosedById(Long closedById) { this.closedById = closedById; }

    public Long getEscalatedById() { return escalatedById; }
    public void setEscalatedById(Long escalatedById) { this.escalatedById = escalatedById; }

    public boolean isDuplicate() { return duplicate; }
    public void setDuplicate(boolean duplicate) { this.duplicate = duplicate; }

    public boolean isFake() { return fake; }
    public void setFake(boolean fake) { this.fake = fake; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }

    public LocalDateTime getEscalatedAt() { return escalatedAt; }
    public void setEscalatedAt(LocalDateTime escalatedAt) { this.escalatedAt = escalatedAt; }

    public LocalDateTime getSlaDeadline() { return slaDeadline; }
    public void setSlaDeadline(LocalDateTime slaDeadline) { this.slaDeadline = slaDeadline; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
