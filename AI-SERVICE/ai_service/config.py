from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parents[1]


@dataclass(frozen=True)
class Settings:
    service_name: str = "complaint-ai-service"
    api_version: str = "v1"
    preload_models: bool = os.getenv("AI_PRELOAD_MODELS", "true").lower() == "true"
    max_input_chars: int = int(os.getenv("AI_MAX_INPUT_CHARS", "2400"))
    model_input_chars: int = int(os.getenv("AI_MODEL_INPUT_CHARS", "900"))
    summary_input_chars: int = int(os.getenv("AI_SUMMARY_INPUT_CHARS", "1600"))
    analyze_timeout_seconds: float = float(os.getenv("AI_ANALYZE_TIMEOUT_SECONDS", "5.5"))
    category_timeout_seconds: float = float(os.getenv("AI_CATEGORY_TIMEOUT_SECONDS", "2.0"))
    summary_timeout_seconds: float = float(os.getenv("AI_SUMMARY_TIMEOUT_SECONDS", "3.0"))
    priority_timeout_seconds: float = float(os.getenv("AI_PRIORITY_TIMEOUT_SECONDS", "2.0"))
    component_timeout_seconds: float = float(os.getenv("AI_COMPONENT_TIMEOUT_SECONDS", "5.0"))
    max_workers: int = int(os.getenv("AI_MAX_WORKERS", "4"))
    cache_ttl_seconds: int = int(os.getenv("AI_CACHE_TTL_SECONDS", "900"))
    cache_max_items: int = int(os.getenv("AI_CACHE_MAX_ITEMS", "2048"))
    classification_model_name: str = os.getenv("AI_CLASSIFICATION_MODEL", "valhalla/distilbart-mnli-12-3")
    summarization_model_name: str = os.getenv("AI_SUMMARIZATION_MODEL", "sshleifer/distilbart-cnn-12-6")
    priority_model_path: str = os.getenv("AI_PRIORITY_MODEL_PATH", str(BASE_DIR / "priority_model"))
    classification_confidence_threshold: float = float(os.getenv("AI_CLASSIFICATION_THRESHOLD", "0.42"))
    rule_confidence_threshold: float = float(os.getenv("AI_RULE_CONFIDENCE_THRESHOLD", "0.88"))
    summary_min_length: int = int(os.getenv("AI_SUMMARY_MIN_LENGTH", "12"))
    summary_max_length: int = int(os.getenv("AI_SUMMARY_MAX_LENGTH", "80"))
    priority_temperature: float = float(os.getenv("AI_PRIORITY_TEMPERATURE", "1.35"))
    log_level: str = os.getenv("AI_LOG_LEVEL", "INFO")


settings = Settings()


ALLOWED_CATEGORIES = (
    "Water Supply",
    "Road Damage",
    "Street Light",
    "Garbage",
    "Drainage",
    "Electricity Issue",
    "Public Safety",
    "Other",
)

PRIORITY_LABELS = ("Low", "Medium", "High")
