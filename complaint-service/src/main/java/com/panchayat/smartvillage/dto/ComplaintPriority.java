package com.panchayat.smartvillage.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum ComplaintPriority {
    LOW,
    MEDIUM,
    HIGH,
    CRITICAL;

    @JsonCreator(mode = JsonCreator.Mode.DELEGATING)
    public static ComplaintPriority fromValue(String value) {
        if (value == null) {
            return null;
        }

        String normalized = value.trim();
        if (normalized.isEmpty()) {
            return null;
        }

        return switch (normalized.toUpperCase()) {
            case "LOW" -> LOW;
            case "MEDIUM" -> MEDIUM;
            case "HIGH" -> HIGH;
            case "CRITICAL" -> CRITICAL;
            default -> null;
        };
    }

    @JsonValue
    public String toJson() {
        return name();
    }
}
