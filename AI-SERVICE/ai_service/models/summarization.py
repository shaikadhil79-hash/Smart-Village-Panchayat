from __future__ import annotations

from threading import Lock

from ai_service.config import settings
from ai_service.models.base import ModelResult
from ai_service.utils.logging import get_logger
from ai_service.utils.text import clamp_chars, clean_summary_text, extractive_fallback_summary


logger = get_logger(__name__)


class SummarizationModel:
    version = "summary-transformer-v1"

    def __init__(self) -> None:
        self._pipeline = None
        self._load_error: str | None = None
        self._load_lock = Lock()
        self._infer_lock = Lock()

    @property
    def model_name(self) -> str:
        return settings.summarization_model_name

    def preload(self) -> None:
        self._load()

    def summarize(self, text: str, max_length: int | None = None) -> ModelResult:
        prepared, truncated = clamp_chars(text, settings.summary_input_chars)
        word_count = len(prepared.split())
        if word_count < 24:
            return ModelResult(
                label=clean_summary_text(extractive_fallback_summary(prepared, max_words=36)),
                confidence=0.72,
                source="extractive-short-text",
                model="extractive-fallback",
                version=self.version,
                metadata={"truncated": truncated},
            )
        summarizer = self._load()
        if summarizer is None:
            return self._fallback_result(prepared, truncated, "summarizer-unavailable")

        requested_max = max_length or settings.summary_max_length
        min_length = min(settings.summary_min_length, max(8, requested_max // 3))
        try:
            with self._infer_lock:
                result = summarizer(
                    prepared,
                    max_length=requested_max,
                    min_length=min_length,
                    truncation=True,
                    do_sample=False,
                )
        except Exception as exc:
            logger.exception(
                "summarizer_failed",
                extra={"event": {"model": self.model_name, "stage": "inference", "error": str(exc)}},
            )
            return self._fallback_result(prepared, truncated, "summarizer-inference-failed")

        summary = clean_summary_text(self._extract_generated_text(result))
        if not summary:
            return self._fallback_result(prepared, truncated, "summarizer-empty-output")
        return ModelResult(
            label=summary,
            confidence=0.86,
            source="model",
            model=self.model_name,
            version=self.version,
            metadata={"truncated": truncated, "max_length": requested_max},
        )

    def _load(self):
        if self._load_error:
            return None

        if self._pipeline is None:
            with self._load_lock:
                if self._pipeline is None and not self._load_error:
                    try:
                        logger.info("summarizer_loading", extra={"event": {"model": self.model_name, "task": "text2text-generation"}})
                        self._validate_model_config()

                        from transformers import pipeline

                        self._pipeline = pipeline("text2text-generation", model=self.model_name)
                        logger.info("summarizer_loaded", extra={"event": {"model": self.model_name, "task": "text2text-generation"}})
                    except Exception as exc:
                        self._load_error = str(exc)
                        logger.exception(
                            "summarizer_failed",
                            extra={"event": {"model": self.model_name, "stage": "load", "error": self._load_error}},
                        )
                        return None
        return self._pipeline

    def _validate_model_config(self) -> None:
        try:
            from transformers import AutoConfig

            config = AutoConfig.from_pretrained(self.model_name)
            if not getattr(config, "is_encoder_decoder", False):
                raise ValueError(f"Configured summarization model is not seq2seq-compatible: {self.model_name}")
        except Exception:
            raise

    def _extract_generated_text(self, result) -> str:
        if not result:
            return ""

        first = result[0] if isinstance(result, list) else result
        if not isinstance(first, dict):
            return str(first).strip()

        return str(first.get("generated_text") or first.get("summary_text") or "").strip()

    def _fallback_result(self, prepared: str, truncated: bool, reason: str) -> ModelResult:
        return ModelResult(
            label=clean_summary_text(extractive_fallback_summary(prepared)),
            confidence=0.0,
            source="extractive-fallback",
            model="extractive-fallback",
            version=self.version,
            metadata={"truncated": truncated, "reason": reason, "loadError": self._load_error},
        )
