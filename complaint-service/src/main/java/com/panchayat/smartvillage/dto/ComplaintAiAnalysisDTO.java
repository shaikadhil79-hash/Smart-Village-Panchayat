package com.panchayat.smartvillage.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ComplaintAiAnalysisDTO {

    private String category;
    private String predictedCategory;
    private Double confidence;
    private String summary;
    private String priority;
    private Double priorityConfidence;
    private String model;
    private boolean modelAvailable;
    private boolean partialFallback;
    private List<String> failedComponents = new ArrayList<>();
    private Map<String, Object> latency;
    private String message;
    private String error;

    public String getPredictedCategory() {
        return predictedCategory;
    }

    public void setPredictedCategory(String predictedCategory) {
        this.predictedCategory = predictedCategory;
        this.category = predictedCategory;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
        this.predictedCategory = category;
    }

    public Double getConfidence() {
        return confidence;
    }

    public void setConfidence(Double confidence) {
        this.confidence = confidence;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public Double getPriorityConfidence() {
        return priorityConfidence;
    }

    public void setPriorityConfidence(Double priorityConfidence) {
        this.priorityConfidence = priorityConfidence;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public boolean isModelAvailable() {
        return modelAvailable;
    }

    public void setModelAvailable(boolean modelAvailable) {
        this.modelAvailable = modelAvailable;
    }

    public boolean isPartialFallback() {
        return partialFallback;
    }

    public void setPartialFallback(boolean partialFallback) {
        this.partialFallback = partialFallback;
    }

    public List<String> getFailedComponents() {
        return failedComponents;
    }

    public void setFailedComponents(List<String> failedComponents) {
        this.failedComponents = failedComponents != null ? failedComponents : new ArrayList<>();
    }

    public Map<String, Object> getLatency() {
        return latency;
    }

    public void setLatency(Map<String, Object> latency) {
        this.latency = latency;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}
