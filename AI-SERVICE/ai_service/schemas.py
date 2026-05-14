from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator

from ai_service.config import ALLOWED_CATEGORIES, PRIORITY_LABELS
from ai_service.utils.text import build_text, normalize_text


class RequestMetadata(BaseModel):
    userId: str | None = Field(default=None, max_length=128)
    location: str | None = Field(default=None, max_length=255)
    timestamp: datetime | None = None
    requestId: str | None = Field(default=None, max_length=128)
    source: str | None = Field(default=None, max_length=64)


class AnalyzeRequest(BaseModel):
    text: str | None = Field(default=None, min_length=1, max_length=4000)
    title: str | None = Field(default=None, max_length=255)
    description: str | None = Field(default=None, max_length=4000)
    category: str | None = Field(default=None, max_length=100)
    metadata: RequestMetadata = Field(default_factory=RequestMetadata)
    maxSummaryLength: int | None = Field(default=None, ge=16, le=160)
    apiVersion: str | None = Field(default="v1", max_length=16)

    @field_validator("text", "title", "description", "category")
    @classmethod
    def normalize_value(cls, value: str | None) -> str | None:
        return normalize_text(value)

    def to_ai_text(self) -> str:
        combined = build_text(self.text, self.title, self.description, self.category)
        if not combined:
            raise ValueError("Complaint text cannot be empty.")
        return combined


class ComponentMetadata(BaseModel):
    source: str
    model: str
    version: str
    latencyMs: float
    fallback: bool = False
    reason: str | None = None


class AnalyzeResponse(BaseModel):
    category: str
    predictedCategory: str
    summary: str
    priority: Literal["Low", "Medium", "High"]
    confidence: float = Field(ge=0.0, le=1.0)
    priorityConfidence: float = Field(ge=0.0, le=1.0)
    modelVersion: str
    latencyMs: float
    cacheHit: bool = False
    modelAvailable: bool = True
    partialFallback: bool = False
    failedComponents: list[str] = Field(default_factory=list)
    latency: dict[str, float] = Field(default_factory=dict)
    metadata: dict[str, Any] = Field(default_factory=dict)
    components: dict[str, ComponentMetadata] = Field(default_factory=dict)
    message: str | None = None
    error: str | None = None
    model: str | None = None

    @field_validator("category", "predictedCategory")
    @classmethod
    def validate_category(cls, value: str) -> str:
        return value if value in ALLOWED_CATEGORIES else "Other"

    @field_validator("summary")
    @classmethod
    def validate_summary(cls, value: str) -> str:
        return normalize_text(value) or "Analysis pending."

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, value: str) -> str:
        return value if value in PRIORITY_LABELS else "Medium"


class CategorizeResponse(BaseModel):
    category: str
    confidence: float
    modelVersion: str
    latencyMs: float


class SummarizeResponse(BaseModel):
    summary: str
    modelVersion: str
    latencyMs: float


class ErrorResponse(BaseModel):
    error: dict[str, Any]
