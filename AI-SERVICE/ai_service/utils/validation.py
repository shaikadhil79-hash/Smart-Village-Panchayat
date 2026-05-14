from __future__ import annotations

from ai_service.config import ALLOWED_CATEGORIES, PRIORITY_LABELS
from ai_service.models.base import ModelResult
from ai_service.utils.text import extractive_fallback_summary, normalize_text


def validate_category(result: ModelResult) -> ModelResult:
    if result.label not in ALLOWED_CATEGORIES:
        return ModelResult("Other", 0.0, "validation-fallback", result.model, result.version, {"reason": "invalid-category"})
    return result


def validate_priority(result: ModelResult, text: str) -> ModelResult:
    if result.label not in PRIORITY_LABELS:
        return ModelResult("Medium", 0.0, "validation-fallback", result.model, result.version, {"reason": "invalid-priority"})
    if result.label == "High" and result.confidence < 0.62:
        metadata = {**result.metadata, "correction": "downgraded-low-high-confidence"}
        return ModelResult("Medium", result.confidence, "validation-correction", result.model, result.version, metadata)
    return result


def validate_summary(result: ModelResult, source_text: str, max_words: int = 55) -> ModelResult:
    summary = normalize_text(result.label)
    if not summary:
        summary = extractive_fallback_summary(source_text)
        return ModelResult(summary, 0.0, "validation-fallback", result.model, result.version, {"reason": "empty-summary"})
    words = summary.split()
    if len(words) > max_words:
        summary = " ".join(words[:max_words]).strip() + "..."
        return ModelResult(summary, result.confidence, "validation-correction", result.model, result.version, {"reason": "summary-too-long"})
    return result

