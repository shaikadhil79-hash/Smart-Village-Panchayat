from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import PlainTextResponse

from ai_service.orchestrator.analyzer import analyzer
from ai_service.schemas import AnalyzeRequest, AnalyzeResponse, CategorizeResponse, SummarizeResponse
from ai_service.services.metrics import metrics
from ai_service.utils.logging import get_logger
from ai_service.utils.timing import now_ms


router = APIRouter()
logger = get_logger(__name__)


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ready", "apiVersion": "v1"}


@router.get("/metrics", response_class=PlainTextResponse)
def prometheus_metrics() -> str:
    return metrics.render_prometheus()


@router.post("/v1/analyze", response_model=AnalyzeResponse)
def analyze_v1(payload: AnalyzeRequest) -> AnalyzeResponse:
    started_at = now_ms()
    logger.info("api_analyze_received", extra={"event": {"requestId": payload.metadata.requestId}})
    try:
        response = analyzer.analyze(payload)
        logger.info(
            "api_analyze_returning",
            extra={
                "event": {
                    "requestId": payload.metadata.requestId,
                    "latencyMs": response.latencyMs,
                    "failedComponents": response.failedComponents,
                    "error": response.error,
                }
            },
        )
        return response
    except Exception as exc:
        logger.exception("api_analyze_forced_fallback", extra={"event": {"requestId": payload.metadata.requestId, "error": str(exc)}})
        return analyzer.fallback_response(payload, started_at, f"api-fallback: {exc}")


@router.post("/v1/categorize", response_model=CategorizeResponse)
def categorize_v1(payload: AnalyzeRequest) -> CategorizeResponse:
    try:
        result = analyzer.categorize(payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return CategorizeResponse(
        category=result.result.label,
        confidence=round(result.result.confidence, 4),
        modelVersion=result.result.version,
        latencyMs=round(result.latency_ms, 2),
    )


@router.post("/v1/summarize", response_model=SummarizeResponse)
def summarize_v1(payload: AnalyzeRequest) -> SummarizeResponse:
    try:
        result = analyzer.summarize(payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return SummarizeResponse(
        summary=result.result.label,
        modelVersion=result.result.version,
        latencyMs=round(result.latency_ms, 2),
    )


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_legacy(payload: AnalyzeRequest) -> AnalyzeResponse:
    return analyze_v1(payload)


@router.post("/categorize", response_model=CategorizeResponse)
def categorize_legacy(payload: AnalyzeRequest) -> CategorizeResponse:
    return categorize_v1(payload)


@router.post("/summarize", response_model=SummarizeResponse)
def summarize_legacy(payload: AnalyzeRequest) -> SummarizeResponse:
    return summarize_v1(payload)
