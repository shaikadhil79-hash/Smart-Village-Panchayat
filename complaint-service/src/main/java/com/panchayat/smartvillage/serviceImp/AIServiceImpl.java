package com.panchayat.smartvillage.serviceImp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

import com.panchayat.smartvillage.dto.ComplaintAiAnalysisDTO;
import com.panchayat.smartvillage.service.AIService;

@Service
public class AIServiceImpl implements AIService {

    private static final Logger log = LoggerFactory.getLogger(AIServiceImpl.class);
    private static final String FALLBACK_CATEGORY = "Other";
    private static final String AI_MODEL_NAME = "complaint-ai-v1";
    private static final int MAX_FAILURES_BEFORE_OPEN = 3;
    private static final long CIRCUIT_OPEN_MS = 30_000L;

    private final RestTemplate restTemplate;
    private final String aiServiceUrl;
    private final String analyzePath;
    private final int maxAttempts;
    private final ObjectMapper objectMapper;
    private final AtomicInteger consecutiveFailures = new AtomicInteger(0);
    private volatile long circuitOpenedAt = 0L;

    public AIServiceImpl(
            @Value("${ai.service.url:http://127.0.0.1:8000}") String aiServiceUrl,
            @Value("${ai.service.connect-timeout-ms:2000}") int connectTimeoutMs,
            @Value("${ai.service.read-timeout-ms:5000}") int readTimeoutMs,
            @Value("${ai.service.analyze-path:/v1/analyze}") String analyzePath,
            @Value("${ai.service.max-attempts:2}") int maxAttempts
    ) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(connectTimeoutMs);
        factory.setReadTimeout(readTimeoutMs);
        this.restTemplate = new RestTemplate(factory);
        this.aiServiceUrl = aiServiceUrl.replaceAll("/+$", "");
        this.analyzePath = analyzePath.startsWith("/") ? analyzePath : "/" + analyzePath;
        this.maxAttempts = Math.max(1, maxAttempts);
        this.objectMapper = new ObjectMapper();
    }

    @Override
    public ComplaintAiAnalysisDTO analyzeComplaint(String complaintText) {
        long startedAt = System.currentTimeMillis();
        ComplaintAiAnalysisDTO analysis = new ComplaintAiAnalysisDTO();
        analysis.setSummary(complaintText);
        analysis.setModel(AI_MODEL_NAME);
        analysis.setModelAvailable(false);

        if (isCircuitOpen()) {
            log.warn("AI circuit is open. Returning degraded analysis without remote call.");
            return buildFallbackAnalysis(analysis, "AI analysis pending. Service temporarily unavailable.");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        Map<String, Object> payload = buildV1Payload(complaintText);
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);
        String endpoint = aiServiceUrl + analyzePath;

        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
            String requestJson = objectMapper.writeValueAsString(payload);
            log.info("Sending request to AI at {} attempt={} payload={}", endpoint, attempt, requestJson);

            ResponseEntity<String> analyzeResponse = restTemplate.postForEntity(
                    endpoint,
                    request,
                    String.class
            );

            String responseBody = analyzeResponse.getBody();
            log.info(
                    "Raw AI response received: status={} body={}",
                    analyzeResponse.getStatusCode(),
                    responseBody
            );

            if (!hasText(responseBody)) {
                log.warn("Fallback triggered because AI response body was empty");
                recordFailure();
                return buildFallbackAnalysis(analysis, "AI analysis pending. Empty AI response.");
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> response = objectMapper.readValue(responseBody, Map.class);
            Object nestedPayload = response.get("data");
            if (nestedPayload instanceof Map<?, ?> nestedMap) {
                @SuppressWarnings("unchecked")
                Map<String, Object> castedPayload = (Map<String, Object>) nestedMap;
                response = castedPayload;
            }

            Object categoryValue = response != null ? response.get("category") : null;
            Object confidenceValue = response != null ? response.get("confidence") : null;
            Object summaryValue = response != null ? response.get("summary") : null;
            Object partialFallbackValue = response != null ? response.get("partialFallback") : null;
            Object failedComponentsValue = response != null ? response.get("failedComponents") : null;
            Object latencyValue = response != null ? response.get("latency") : null;
            Object errorValue = response != null ? response.get("error") : null;
            Object priorityConfidenceValue = response != null ? response.get("priorityConfidence") : null;
            if (priorityConfidenceValue == null && response != null) {
                priorityConfidenceValue = response.get("priority_confidence");
            }

            String category = categoryValue != null ? categoryValue.toString() : FALLBACK_CATEGORY;
            String summary = summaryValue != null ? summaryValue.toString() : analysis.getSummary();
            String priority = response != null && response.get("priority") != null
                    ? (String) response.get("priority")
                    : null;
            Double confidence = confidenceValue != null
                    ? Double.valueOf(confidenceValue.toString())
                    : null;
            Double priorityConfidence = priorityConfidenceValue != null
                    ? Double.valueOf(priorityConfidenceValue.toString())
                    : null;
            boolean partialFallback = partialFallbackValue instanceof Boolean partialFallbackBoolean && partialFallbackBoolean;
            category = hasText(category) ? category.trim() : FALLBACK_CATEGORY;
            summary = hasText(summary) ? summary.trim() : analysis.getSummary();
            if (priority != null) {
                priority = priority.trim();
                if (priority.isEmpty()) {
                    priority = null;
                }
            }

            log.info("Mapped AI response payload={}", objectMapper.writeValueAsString(response));

            log.info(
                    "Extracted AI response values category='{}', confidence={}, summaryPresent={}, priority='{}', priorityConfidence={}",
                    category,
                    confidence,
                    hasText(summary),
                    priority,
                    priorityConfidence
            );
            if (!hasText(priority)) {
                log.warn("AI response priority is null or blank after mapping. responseKeys={}", response != null ? response.keySet() : null);
            }

            analysis.setCategory(category);
            analysis.setSummary(summary);
            analysis.setPriority(priority);
            analysis.setConfidence(confidence);
            analysis.setPriorityConfidence(priorityConfidence);
            analysis.setPartialFallback(partialFallback);
            analysis.setFailedComponents(toStringList(failedComponentsValue));
            analysis.setError(errorValue != null ? errorValue.toString() : null);
            if (latencyValue instanceof Map<?, ?> latencyMap) {
                @SuppressWarnings("unchecked")
                Map<String, Object> typedLatency = (Map<String, Object>) latencyMap;
                analysis.setLatency(typedLatency);
            }

            analysis.setModelAvailable(hasText(category) || hasText(summary));
            analysis.setMessage(partialFallback ? "Some AI insights may be limited, but you can continue." : null);
            consecutiveFailures.set(0);
            log.info(
                    "ComplaintAiAnalysisDTO after mapping category='{}', confidence={}, summaryPresent={}, priority='{}', priorityConfidence={}, modelAvailable={}",
                    analysis.getCategory(),
                    analysis.getConfidence(),
                    hasText(analysis.getSummary()),
                    analysis.getPriority(),
                    analysis.getPriorityConfidence(),
                    analysis.isModelAvailable()
            );
            log.info(
                    "AI analysis response received in {} ms with category='{}', confidence={}, summaryPresent={}, priority='{}', priorityConfidence={}, finalResponse={}",
                    System.currentTimeMillis() - startedAt,
                    analysis.getCategory(),
                    analysis.getConfidence(),
                    hasText(analysis.getSummary()),
                    analysis.getPriority(),
                    analysis.getPriorityConfidence(),
                    objectMapper.writeValueAsString(analysis)
            );
            return analysis;
            } catch (Exception ex) {
            log.warn(
                    "AI request attempt {} failed after {} ms: {}",
                    attempt,
                    System.currentTimeMillis() - startedAt,
                    ex.getMessage()
            );
            if (attempt >= maxAttempts) {
                recordFailure();
                return buildFallbackAnalysis(analysis, "AI analysis pending. Stored fallback values instead.");
            }
            sleepBackoff(attempt);
            }
        }

        return buildFallbackAnalysis(analysis, "AI analysis pending.");
    }

    private ComplaintAiAnalysisDTO buildFallbackAnalysis(ComplaintAiAnalysisDTO analysis, String reason) {
        analysis.setCategory(FALLBACK_CATEGORY);
        analysis.setConfidence(0.0);
        analysis.setPriority("MEDIUM");
        analysis.setPriorityConfidence(0.0);
        analysis.setPartialFallback(false);
        analysis.setFailedComponents(List.of("category", "summary", "priority"));
        analysis.setError(reason);
        analysis.setModelAvailable(false);
        analysis.setMessage(reason);
        return analysis;
    }

    private List<String> toStringList(Object value) {
        if (!(value instanceof List<?> rawList)) {
            return new ArrayList<>();
        }

        List<String> values = new ArrayList<>();
        for (Object item : rawList) {
            if (item != null && hasText(item.toString())) {
                values.add(item.toString());
            }
        }
        return values;
    }

    private Map<String, Object> buildV1Payload(String complaintText) {
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("source", "complaint-service");
        metadata.put("timestamp", Instant.now().toString());

        Map<String, Object> payload = new HashMap<>();
        payload.put("text", complaintText);
        payload.put("apiVersion", "v1");
        payload.put("metadata", metadata);
        return payload;
    }

    private void recordFailure() {
        int failures = consecutiveFailures.incrementAndGet();
        if (failures >= MAX_FAILURES_BEFORE_OPEN) {
            circuitOpenedAt = System.currentTimeMillis();
            log.warn("AI circuit opened after {} consecutive failures", failures);
        }
    }

    private boolean isCircuitOpen() {
        long openedAt = circuitOpenedAt;
        if (openedAt == 0L) {
            return false;
        }
        if (System.currentTimeMillis() - openedAt > CIRCUIT_OPEN_MS) {
            circuitOpenedAt = 0L;
            consecutiveFailures.set(0);
            return false;
        }
        return true;
    }

    private void sleepBackoff(int attempt) {
        try {
            Thread.sleep(150L * attempt);
        } catch (InterruptedException interruptedException) {
            Thread.currentThread().interrupt();
        }
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

}
