package com.panchayat.smartvillage.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum ComplaintCategory {
    WATER_SUPPLY,
    ROAD_DAMAGE,
    STREET_LIGHT,
    GARBAGE,
    DRAINAGE,
    ELECTRICITY_ISSUE,
    PUBLIC_SAFETY,
    OTHER;

    @JsonCreator(mode = JsonCreator.Mode.DELEGATING)
    public static ComplaintCategory fromValue(String value) {
        if (value == null) {
            return null;
        }

        String normalized = value.trim();
        if (normalized.isEmpty()) {
            return null;
        }

        return switch (normalized.toUpperCase().replace(' ', '_')) {
            case "WATER", "WATER_SUPPLY" -> WATER_SUPPLY;
            case "ROAD", "ROAD_DAMAGE" -> ROAD_DAMAGE;
            case "STREET_LIGHT", "STREETLIGHT" -> STREET_LIGHT;
            case "GARBAGE" -> GARBAGE;
            case "DRAINAGE" -> DRAINAGE;
            case "ELECTRICITY", "ELECTRICITY_ISSUE", "POWER", "POWER_CUT", "POWER_OUTAGE" -> ELECTRICITY_ISSUE;
            case "PUBLIC_SAFETY", "PUBLICSAFETY" -> PUBLIC_SAFETY;
            case "OTHER" -> OTHER;
            default -> null;
        };
    }

    @JsonValue
    public String toJson() {
        return name();
    }
}
