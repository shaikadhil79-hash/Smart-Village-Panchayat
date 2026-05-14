package com.ep.can_number.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@Component
public class JwtUtil {

    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final String SECRET_KEY = "XSD3YlkSDUkfXzNpjiyyQoH5nFmhlIemPvzSipxe/lQ=";

    private final byte[] signingKey;
    private final ObjectMapper objectMapper;

    public JwtUtil(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.signingKey = Base64.getDecoder().decode(SECRET_KEY);
    }

    public String extractUserId(String token) {
        return String.valueOf(readPayload(token).getOrDefault("sub", ""));
    }

    public String extractRole(String token) {
        Object role = readPayload(token).get("role");
        return role == null ? "" : String.valueOf(role);
    }

    public boolean isTokenValid(String token) {
        try {
            Map<String, Object> payload = readPayload(token);
            Object expiration = payload.get("exp");
            if (expiration == null) {
                return false;
            }

            long expiresAt = Long.parseLong(String.valueOf(expiration));
            return Instant.now().getEpochSecond() < expiresAt;
        } catch (Exception ex) {
            return false;
        }
    }

    private Map<String, Object> readPayload(String token) {
        try {
            String[] segments = token.split("\\.");
            if (segments.length != 3) {
                throw new IllegalArgumentException("Invalid JWT format");
            }

            String signingInput = segments[0] + "." + segments[1];
            String expectedSignature = sign(signingInput);
            if (!MessageDigest.isEqual(
                    expectedSignature.getBytes(StandardCharsets.UTF_8),
                    segments[2].getBytes(StandardCharsets.UTF_8))) {
                throw new IllegalArgumentException("Invalid JWT signature");
            }

            byte[] payloadBytes = Base64.getUrlDecoder().decode(segments[1]);
            return objectMapper.readValue(payloadBytes, new TypeReference<Map<String, Object>>() { });
        } catch (Exception ex) {
            throw new IllegalArgumentException("Invalid JWT token", ex);
        }
    }

    private String sign(String signingInput) throws Exception {
        Mac mac = Mac.getInstance(HMAC_ALGORITHM);
        mac.init(new SecretKeySpec(signingKey, HMAC_ALGORITHM));
        byte[] signature = mac.doFinal(signingInput.getBytes(StandardCharsets.UTF_8));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(signature);
    }
}
