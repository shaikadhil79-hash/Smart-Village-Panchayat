from __future__ import annotations

from concurrent.futures import Future, ThreadPoolExecutor, TimeoutError as FutureTimeoutError
from dataclasses import dataclass
from typing import Callable

from ai_service.cache.lru import InMemoryTTLCache, cache_key_for_text
from ai_service.config import settings
from ai_service.models.base import ModelResult
from ai_service.models.registry import models
from ai_service.schemas import AnalyzeRequest, AnalyzeResponse, ComponentMetadata
from ai_service.services.metrics import metrics
from ai_service.services.rules import ComplaintRuleEngine
from ai_service.utils.logging import get_logger
from ai_service.utils.text import clamp_chars, clean_summary_text, extractive_fallback_summary
from ai_service.utils.timing import now_ms
from ai_service.utils.validation import validate_category, validate_priority, validate_summary


logger = get_logger(__name__)


@dataclass(frozen=True)
class ComponentResult:
    result: ModelResult
    latency_ms: float
    fallback: bool = False
    reason: str | None = None


class ComplaintAnalyzer:
    def __init__(self) -> None:
        self.rules = ComplaintRuleEngine()
        self.cache: InMemoryTTLCache[AnalyzeResponse] = InMemoryTTLCache(
            max_items=settings.cache_max_items,
            ttl_seconds=settings.cache_ttl_seconds,
        )
        self.category_executor = ThreadPoolExecutor(max_workers=2, thread_name_prefix="ai-category")
        self.summary_executor = ThreadPoolExecutor(max_workers=2, thread_name_prefix="ai-summary")
        self.priority_executor = ThreadPoolExecutor(max_workers=2, thread_name_prefix="ai-priority")

    def shutdown(self) -> None:
        self.category_executor.shutdown(wait=False, cancel_futures=True)
        self.summary_executor.shutdown(wait=False, cancel_futures=True)
        self.priority_executor.shutdown(wait=False, cancel_futures=True)

    def analyze(self, request: AnalyzeRequest) -> AnalyzeResponse:
        started_at = now_ms()
        request_id = request.metadata.requestId
        logger.info("analysis_request_received", extra={"event": {"requestId": request_id}})
        try:
            text, request_truncated = clamp_chars(request.to_ai_text(), settings.max_input_chars)
            cache_key = cache_key_for_text(text, settings.api_version, models.fingerprint)
            cached = self.cache.get(cache_key)
            if cached:
                metrics.increment("ai_cache_hits_total")
                response = cached.model_copy(update={"cacheHit": True, "latencyMs": round(now_ms() - started_at, 2)})
                logger.info("analysis_response_sent", extra={"event": {"requestId": request_id, "cacheHit": True, "latencyMs": response.latencyMs}})
                return response

            metrics.increment("ai_cache_misses_total")
            provisional_category = self._provisional_priority_category(text, request.category)
            deadline_ms = started_at + settings.analyze_timeout_seconds * 1000
            futures: dict[str, Future[ComponentResult]] = {
                "category": self.category_executor.submit(self._safe_component, "category", lambda: self._classify(text)),
                "summary": self.summary_executor.submit(self._safe_component, "summary", lambda: self._summarize(text, request.maxSummaryLength)),
                "priority": self.priority_executor.submit(self._safe_component, "priority", lambda: self._prioritize(text, provisional_category)),
            }

            category_result = self._result_or_fallback(
                futures["category"],
                "category",
                settings.category_timeout_seconds,
                deadline_ms,
                lambda: self._category_fallback(text, "category-timeout-or-error"),
            )
            summary_result = self._result_or_fallback(
                futures["summary"],
                "summary",
                settings.summary_timeout_seconds,
                deadline_ms,
                lambda: self._summary_fallback(text, "summary-timeout-or-error"),
            )
            priority_result = self._result_or_fallback(
                futures["priority"],
                "priority",
                settings.priority_timeout_seconds,
                deadline_ms,
                lambda: self._priority_fallback(text, category_result.result.label, "priority-timeout-or-error"),
            )

            response = self._build_response(
                category_result=category_result,
                summary_result=summary_result,
                priority_result=priority_result,
                started_at=started_at,
                request=request,
                request_truncated=request_truncated,
                cache_key=cache_key,
                error=None,
            )
            self.cache.set(cache_key, response)
            metrics.observe_latency("ai_analyze_latency_ms", response.latencyMs)
            logger.info(
                "analysis_response_sent",
                extra={
                    "event": {
                        "requestId": request_id,
                        "latencyMs": response.latencyMs,
                        "failedComponents": response.failedComponents,
                        "partialFallback": response.partialFallback,
                    }
                },
            )
            return response
        except Exception as exc:
            logger.exception("analysis_unhandled_failure", extra={"event": {"requestId": request_id, "error": str(exc)}})
            return self.fallback_response(request, started_at, f"analysis-failure: {exc}")

    def categorize(self, request: AnalyzeRequest) -> ComponentResult:
        return self._classify(request.to_ai_text())

    def summarize(self, request: AnalyzeRequest) -> ComponentResult:
        return self._summarize(request.to_ai_text(), request.maxSummaryLength)

    def _classify(self, text: str) -> ComponentResult:
        started_at = now_ms()
        logger.info("component_started", extra={"event": {"component": "category"}})
        rule = self.rules.category(text)
        if rule and rule.confidence >= settings.rule_confidence_threshold:
            result = ModelResult(rule.label, rule.confidence, "rule", "category-rules", "rules-v2", {"reason": rule.reason})
        else:
            result = models.classifier.predict(text)
            if rule and rule.confidence > result.confidence:
                result = ModelResult(rule.label, rule.confidence, "rule-model-override", "category-rules", "rules-v2", {"reason": rule.reason})
        result = validate_category(result)
        latency_ms = now_ms() - started_at
        metrics.observe_latency("ai_component_latency_ms", latency_ms, {"component": "category", "source": result.source})
        logger.info("component_completed", extra={"event": {"component": "category", "latencyMs": round(latency_ms, 2), "source": result.source}})
        return ComponentResult(result, latency_ms)

    def _summarize(self, text: str, max_length: int | None) -> ComponentResult:
        started_at = now_ms()
        logger.info("component_started", extra={"event": {"component": "summary"}})
        result = validate_summary(models.summarizer.summarize(text, max_length), text)
        latency_ms = now_ms() - started_at
        metrics.observe_latency("ai_component_latency_ms", latency_ms, {"component": "summary", "source": result.source})
        logger.info("component_completed", extra={"event": {"component": "summary", "latencyMs": round(latency_ms, 2), "source": result.source}})
        return ComponentResult(result, latency_ms)

    def _prioritize(self, text: str, category: str) -> ComponentResult:
        started_at = now_ms()
        logger.info("component_started", extra={"event": {"component": "priority", "category": category}})
        rule = self.rules.priority(text, category)
        if rule and rule.confidence >= 0.88:
            result = ModelResult(rule.label, rule.confidence, "rule", "priority-rules", "rules-v2", {"reason": rule.reason})
        else:
            model_result = models.priority.predict(text)
            if rule and rule.confidence >= model_result.confidence:
                result = ModelResult(rule.label, rule.confidence, "rule-model-ensemble", "priority-rules", "rules-v2", {"reason": rule.reason, "model": model_result.metadata})
            else:
                result = model_result
        result = validate_priority(result, text)
        latency_ms = now_ms() - started_at
        metrics.observe_latency("ai_component_latency_ms", latency_ms, {"component": "priority", "source": result.source})
        logger.info("component_completed", extra={"event": {"component": "priority", "latencyMs": round(latency_ms, 2), "source": result.source}})
        logger.info(
            "priority_distribution",
            extra={
                "event": {
                    "priority": result.label,
                    "confidence": round(result.confidence, 4),
                    "source": result.source,
                    "distribution": result.metadata.get("calibratedProbabilities"),
                    "rawDistribution": result.metadata.get("rawProbabilities"),
                }
            },
        )
        return ComponentResult(result, latency_ms)

    def _result_or_fallback(
        self,
        future: Future[ComponentResult],
        component: str,
        timeout_seconds: float,
        deadline_ms: float,
        fallback_factory: Callable[[], ComponentResult],
    ) -> ComponentResult:
        remaining_seconds = max(0.01, (deadline_ms - now_ms()) / 1000)
        effective_timeout = min(timeout_seconds, remaining_seconds)
        try:
            return future.result(timeout=effective_timeout)
        except FutureTimeoutError:
            future.cancel()
            metrics.increment("ai_component_timeouts_total", {"component": component})
            logger.warning("component_timeout", extra={"event": {"component": component, "timeoutSeconds": round(effective_timeout, 2)}})
            return self._safe_fallback(component, fallback_factory, f"{component}-timeout")
        except Exception as exc:
            metrics.increment("ai_component_failures_total", {"component": component})
            logger.exception("component_failure", extra={"event": {"component": component, "error": str(exc)}})
            return self._safe_fallback(component, fallback_factory, f"{component}-failure")

    def _safe_component(self, component: str, factory: Callable[[], ComponentResult]) -> ComponentResult:
        try:
            return factory()
        except Exception as exc:
            logger.exception("component_thread_failure", extra={"event": {"component": component, "error": str(exc)}})
            raise

    def _safe_fallback(self, component: str, fallback_factory: Callable[[], ComponentResult], reason: str) -> ComponentResult:
        try:
            return fallback_factory()
        except Exception as exc:
            logger.exception("fallback_failure", extra={"event": {"component": component, "error": str(exc)}})
            label = "Medium" if component == "priority" else "Other"
            if component == "summary":
                label = "AI analysis is limited right now. Please continue with the complaint details provided."
            return ComponentResult(ModelResult(label, 0.0, "fallback", f"default-{component}", "fallback-v1"), 0.0, True, reason)

    def _category_fallback(self, text: str, reason: str = "category-timeout-or-error") -> ComponentResult:
        rule = self.rules.category(text)
        result = (
            ModelResult(rule.label, rule.confidence, "fallback-rule", "category-rules", "rules-v2", {"reason": rule.reason})
            if rule
            else ModelResult("Other", 0.0, "fallback", "default-category", "fallback-v1")
        )
        return ComponentResult(validate_category(result), 0.0, True, reason)

    def _summary_fallback(self, text: str, reason: str = "summary-timeout-or-error") -> ComponentResult:
        return ComponentResult(
            ModelResult(clean_summary_text(extractive_fallback_summary(text)), 0.0, "fallback", "extractive-fallback", "fallback-v1"),
            0.0,
            True,
            reason,
        )

    def _priority_fallback(self, text: str, category: str | None = None, reason: str = "priority-timeout-or-error") -> ComponentResult:
        rule = self.rules.priority(text, category)
        result = ModelResult(rule.label, rule.confidence, "fallback-rule", "priority-rules", "rules-v2") if rule else ModelResult("Medium", 0.0, "fallback", "default-priority", "fallback-v1")
        return ComponentResult(result, 0.0, True, reason)

    def _provisional_priority_category(self, text: str, category: str | None) -> str:
        if category:
            return validate_category(ModelResult(category, 0.0, "request", "request-category", "request")).label
        rule = self.rules.category(text)
        return rule.label if rule else "Other"

    def _build_response(
        self,
        category_result: ComponentResult,
        summary_result: ComponentResult,
        priority_result: ComponentResult,
        started_at: float,
        request: AnalyzeRequest,
        request_truncated: bool,
        cache_key: str | None,
        error: str | None,
    ) -> AnalyzeResponse:
        total_latency_ms = now_ms() - started_at
        component_results = {
            "category": category_result,
            "summary": summary_result,
            "priority": priority_result,
        }
        failed_components = [name for name, result in component_results.items() if result.fallback]
        partial_fallback = bool(failed_components)
        return AnalyzeResponse(
            category=category_result.result.label,
            predictedCategory=category_result.result.label,
            summary=summary_result.result.label,
            priority=priority_result.result.label,  # type: ignore[arg-type]
            confidence=round(category_result.result.confidence, 4),
            priorityConfidence=round(priority_result.result.confidence, 4),
            modelVersion=models.fingerprint,
            latencyMs=round(total_latency_ms, 2),
            cacheHit=False,
            modelAvailable=not error and bool(category_result.result.label and summary_result.result.label),
            partialFallback=partial_fallback,
            failedComponents=failed_components,
            latency={
                "totalMs": round(total_latency_ms, 2),
                "categoryMs": round(category_result.latency_ms, 2),
                "summaryMs": round(summary_result.latency_ms, 2),
                "priorityMs": round(priority_result.latency_ms, 2),
            },
            components={
                "category": self._component_metadata(category_result),
                "summary": self._component_metadata(summary_result),
                "priority": self._component_metadata(priority_result),
            },
            metadata={
                "apiVersion": settings.api_version,
                "requestId": request.metadata.requestId,
                "inputTruncated": request_truncated,
                "cacheKey": cache_key[:18] if cache_key else None,
            },
            model=models.fingerprint,
            message=None if not partial_fallback else "Some AI insights may be limited, but you can continue.",
            error=error,
        )

    def fallback_response(self, request: AnalyzeRequest | None, started_at: float | None = None, error: str = "analysis-failure") -> AnalyzeResponse:
        started = started_at if started_at is not None else now_ms()
        text = ""
        request_truncated = False
        if request is not None:
            try:
                text, request_truncated = clamp_chars(request.to_ai_text(), settings.max_input_chars)
            except Exception:
                text = ""
        summary_text = clean_summary_text(extractive_fallback_summary(text)) if text else "AI analysis is limited right now. Please continue with the complaint details provided."
        fallback_request = request or AnalyzeRequest(text="AI analysis unavailable")
        return self._build_response(
            category_result=ComponentResult(ModelResult("Other", 0.0, "fallback", "default-category", "fallback-v1"), 0.0, True, "analysis-failure"),
            summary_result=ComponentResult(ModelResult(summary_text, 0.0, "fallback", "extractive-fallback", "fallback-v1"), 0.0, True, "analysis-failure"),
            priority_result=ComponentResult(ModelResult("Medium", 0.0, "fallback", "default-priority", "fallback-v1"), 0.0, True, "analysis-failure"),
            started_at=started,
            request=fallback_request,
            request_truncated=request_truncated,
            cache_key=None,
            error=error,
        )

    def _component_metadata(self, component: ComponentResult) -> ComponentMetadata:
        return ComponentMetadata(
            source=component.result.source,
            model=component.result.model,
            version=component.result.version,
            latencyMs=round(component.latency_ms, 2),
            fallback=component.fallback,
            reason=component.reason,
        )


analyzer = ComplaintAnalyzer()
