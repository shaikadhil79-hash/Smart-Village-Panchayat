from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True)
class ModelResult:
    label: str
    confidence: float
    source: str
    model: str
    version: str
    metadata: dict[str, Any] = field(default_factory=dict)

