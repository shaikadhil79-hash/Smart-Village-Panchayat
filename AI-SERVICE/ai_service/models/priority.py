from __future__ import annotations

from threading import Lock

from ai_service.config import PRIORITY_LABELS, settings
from ai_service.models.base import ModelResult
from ai_service.utils.text import clamp_chars


class PriorityModel:
    version = "priority-calibrated-v2"
    class_thresholds = {"Low": 0.34, "Medium": 0.38, "High": 0.62}
    post_adjustments = {"Low": 0.04, "Medium": 0.02, "High": -0.10}

    def __init__(self) -> None:
        self._tokenizer = None
        self._model = None
        self._load_lock = Lock()
        self._infer_lock = Lock()

    @property
    def model_name(self) -> str:
        return settings.priority_model_path

    def preload(self) -> None:
        self._load()

    def predict(self, text: str) -> ModelResult:
        prepared, truncated = clamp_chars(text, settings.model_input_chars)
        tokenizer, model = self._load()
        import torch

        inputs = tokenizer(prepared, truncation=True, padding=True, return_tensors="pt")
        with self._infer_lock, torch.no_grad():
            outputs = model(**inputs)
            logits = outputs.logits / settings.priority_temperature
            raw_probabilities = torch.softmax(outputs.logits, dim=-1)[0]
            calibrated = torch.softmax(logits, dim=-1)[0]

        scores = {
            PRIORITY_LABELS[index]: max(0.0, float(calibrated[index].item()) + self.post_adjustments[PRIORITY_LABELS[index]])
            for index in range(len(PRIORITY_LABELS))
        }
        total = sum(scores.values()) or 1.0
        scores = {label: value / total for label, value in scores.items()}
        label = max(scores, key=scores.get)
        confidence = scores[label]

        if confidence < self.class_thresholds[label]:
            label = "Medium"
            confidence = scores.get("Medium", confidence)

        return ModelResult(
            label=label,
            confidence=float(confidence),
            source="model-calibrated",
            model=self.model_name,
            version=self.version,
            metadata={
                "truncated": truncated,
                "rawProbabilities": {PRIORITY_LABELS[i]: float(raw_probabilities[i].item()) for i in range(len(PRIORITY_LABELS))},
                "calibratedProbabilities": scores,
                "temperature": settings.priority_temperature,
                "thresholds": self.class_thresholds,
            },
        )

    def _load(self):
        if self._model is None or self._tokenizer is None:
            with self._load_lock:
                if self._model is None or self._tokenizer is None:
                    from transformers import AutoModelForSequenceClassification, AutoTokenizer

                    self._tokenizer = AutoTokenizer.from_pretrained(self.model_name)
                    self._model = AutoModelForSequenceClassification.from_pretrained(self.model_name)
                    self._model.eval()
        return self._tokenizer, self._model
