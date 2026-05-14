from __future__ import annotations

from threading import Lock

from ai_service.config import ALLOWED_CATEGORIES, settings
from ai_service.models.base import ModelResult
from ai_service.utils.text import clamp_chars


class ClassificationModel:
    version = "category-zero-shot-v2"

    def __init__(self) -> None:
        self._pipeline = None
        self._load_lock = Lock()
        self._infer_lock = Lock()

    @property
    def model_name(self) -> str:
        return settings.classification_model_name

    def preload(self) -> None:
        self._load()

    def predict(self, text: str) -> ModelResult:
        prepared, truncated = clamp_chars(text, settings.model_input_chars)
        classifier = self._load()
        with self._infer_lock:
            result = classifier(prepared, list(ALLOWED_CATEGORIES[:-1]), multi_label=False)
        label = str(result["labels"][0])
        confidence = float(result["scores"][0])
        if confidence < settings.classification_confidence_threshold:
            label = "Other"
        return ModelResult(
            label=label,
            confidence=confidence,
            source="model" if label != "Other" else "low-confidence-fallback",
            model=self.model_name,
            version=self.version,
            metadata={"truncated": truncated},
        )

    def _load(self):
        if self._pipeline is None:
            with self._load_lock:
                if self._pipeline is None:
                    from transformers import pipeline

                    self._pipeline = pipeline("zero-shot-classification", model=self.model_name)
        return self._pipeline
