from __future__ import annotations

from ai_service.models.classification import ClassificationModel
from ai_service.models.priority import PriorityModel
from ai_service.models.summarization import SummarizationModel
from ai_service.utils.logging import get_logger


logger = get_logger(__name__)


class ModelRegistry:
    def __init__(self) -> None:
        self.classifier = ClassificationModel()
        self.summarizer = SummarizationModel()
        self.priority = PriorityModel()

    @property
    def fingerprint(self) -> str:
        return "|".join(
            [
                self.classifier.version,
                self.summarizer.version,
                self.priority.version,
            ]
        )

    def preload(self) -> None:
        for name, model in (
            ("classifier", self.classifier),
            ("summarizer", self.summarizer),
            ("priority", self.priority),
        ):
            try:
                model.preload()
            except Exception as exc:
                logger.exception("model_preload_failed", extra={"event": {"component": name, "error": str(exc)}})


models = ModelRegistry()
