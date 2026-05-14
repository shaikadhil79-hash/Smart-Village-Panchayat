package com.panchayat.smartvillage.dto;

public class AiCategorizeResponseDTO {

    private String category;
    private Double score;

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Double getScore() {
        return score;
    }

    public void setScore(Double score) {
        this.score = score;
    }
}
