package com.panchayat.smartvillage.dto;

public class AiTextRequestDTO {

    private String text;

    public AiTextRequestDTO() {
    }

    public AiTextRequestDTO(String text) {
        this.text = text;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
