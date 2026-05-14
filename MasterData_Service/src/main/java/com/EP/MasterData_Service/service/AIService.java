package com.EP.MasterData_Service.service;

import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class AIService {

    private static final Logger logger = LoggerFactory.getLogger(AIService.class);
    private static final String AI_CATEGORIZE_URL = "http://localhost:8000/categorize";

    private final RestTemplate restTemplate;

    public AIService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public String categorize(String text) {

        // 🔹 Set headers
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // 🔹 Create request body
        Map<String, String> requestBody = Map.of("text", text);

        HttpEntity<Map<String, String>> requestEntity =
                new HttpEntity<>(requestBody, headers);

        // 🔹 Call FastAPI
        ResponseEntity<JsonNode> response = restTemplate.postForEntity(
                AI_CATEGORIZE_URL,
                requestEntity,
                JsonNode.class
        );

        // 🔹 Get response body
        JsonNode responseBody = response.getBody();

        logger.info("AI categorize response: {}", responseBody);

        // 🔹 Validate response
        if (responseBody == null || !responseBody.has("category")) {
            throw new RuntimeException("Invalid AI response: missing category");
        }

        // 🔹 Extract category
        String category = responseBody.get("category").asText();

        if (category == null || category.isEmpty()) {
            throw new RuntimeException("Invalid AI response: empty category");
        }

        return category;
    }
}