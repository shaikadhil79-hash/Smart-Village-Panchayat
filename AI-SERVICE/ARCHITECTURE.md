# Complaint AI Inference Service

## Folder Structure

```text
AI-SERVICE/
  app.py                         # uvicorn compatibility entrypoint
  ai_service/
    main.py                      # FastAPI app, lifecycle, error boundaries
    config.py                    # deployment knobs and model versions
    api/routes.py                # /v1 contract plus legacy routes
    orchestrator/analyzer.py     # routing, fan-out, timeout, fallback, cache
    models/
      classification.py          # zero-shot category model
      summarization.py           # transformer summarization model
      priority.py                # calibrated custom priority model
      registry.py                # model registry and version fingerprint
    services/
      rules.py                   # category/priority business rules
      metrics.py                 # Prometheus-compatible metric text
    cache/lru.py                 # in-memory TTL LRU; replaceable by Redis
    utils/
      validation.py              # output validation/correction
      logging.py                 # structured JSON logs
      text.py                    # normalization and truncation
      timing.py
```

## API Contract

Primary endpoint: `POST /v1/analyze`

Request:

```json
{
  "text": "Water pipe leaking near ward office for two days",
  "metadata": {
    "userId": "123",
    "location": "Ward 4",
    "timestamp": "2026-04-29T10:30:00Z",
    "requestId": "complaint-123",
    "source": "complaint-service"
  },
  "maxSummaryLength": 80,
  "apiVersion": "v1"
}
```

Response:

```json
{
  "category": "Water Supply",
  "predictedCategory": "Water Supply",
  "summary": "Water pipe leaking near ward office for two days.",
  "priority": "Medium",
  "confidence": 0.92,
  "priorityConfidence": 0.58,
  "modelVersion": "category-zero-shot-v2|summary-transformer-v1|priority-calibrated-v2",
  "latencyMs": 134.5,
  "cacheHit": false,
  "modelAvailable": true,
  "metadata": {
    "apiVersion": "v1",
    "requestId": "complaint-123",
    "inputTruncated": false
  },
  "components": {
    "category": {
      "source": "rule",
      "model": "category-rules",
      "version": "rules-v2",
      "latencyMs": 0.2,
      "fallback": false
    }
  }
}
```

Error format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid AI request payload.",
    "details": []
  }
}
```

Legacy `/analyze`, `/categorize`, and `/summarize` remain available and delegate to the versioned handlers.

## Architecture Decisions

- Orchestration happens in `ai_service/orchestrator/analyzer.py`. Category rules run first; high-confidence rule hits skip the zero-shot model. Summary and priority run in parallel, each with independent timeout/fallback so one failure does not poison the full response.
- Model calls live only under `ai_service/models/`. Models are lazy-loaded by default to keep service startup predictable on small machines; set `AI_PRELOAD_MODELS=true` for warm pods where readiness should wait for model load.
- Thread safety is handled with per-model load locks and inference locks. This protects HuggingFace pipeline/model objects under concurrent FastAPI worker threads.
- Caching happens in `cache/lru.py` and is used by the analyzer. The key is `sha256(normalized text)` plus API/model fingerprint. Redis can replace the cache by implementing the same `get/set` shape.
- Output validation happens after every model call in `utils/validation.py`: allowed category set, confidence threshold fallback, summary length correction, and priority sanity checks.
- Priority calibration is in `models/priority.py`: temperature scaling, per-class thresholds, post-adjustment against High overprediction, and distribution logging. Business rules can boost true critical events and downgrade minor complaints.
- Observability is structured JSON logs plus `/metrics` for Prometheus scraping. Logs include latency, model version, confidence, priority distributions, fallback reasons, and cache hits.
- Java resilience is implemented in `complaint-service/.../AIServiceImpl.java`: versioned `/v1/analyze`, connect/read timeout, bounded retry with backoff, circuit breaker, and degraded `"AI analysis pending"` fallback.
- Frontend loading is staged in `complaint-form`: analysis, category, summary, priority. It uses step progress and skeleton lines instead of a static spinner.

## Async Processing Design

For heavy production load, keep `/v1/analyze` for synchronous UX hints and add an async flow:

1. Java writes complaint immediately with `aiStatus=PENDING`.
2. Java publishes `{complaintId, text, metadata}` to Kafka/RabbitMQ.
3. AI worker consumes, calls the same `ComplaintAnalyzer`, stores result through Java callback or result topic.
4. UI polls complaint details or receives WebSocket/SSE update.

This keeps the complaint submission path independent of model latency while still reusing the same validation, calibration, and caching layer.

