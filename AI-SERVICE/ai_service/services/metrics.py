from __future__ import annotations

from collections import defaultdict
from threading import Lock


class MetricsRegistry:
    def __init__(self) -> None:
        self._lock = Lock()
        self._counters: dict[str, int] = defaultdict(int)
        self._latencies: dict[str, list[float]] = defaultdict(list)

    def increment(self, name: str, labels: dict[str, str] | None = None) -> None:
        with self._lock:
            self._counters[self._key(name, labels)] += 1

    def observe_latency(self, name: str, latency_ms: float, labels: dict[str, str] | None = None) -> None:
        with self._lock:
            values = self._latencies[self._key(name, labels)]
            values.append(latency_ms)
            if len(values) > 1000:
                del values[:500]

    def render_prometheus(self) -> str:
        lines: list[str] = []
        with self._lock:
            for key, value in sorted(self._counters.items()):
                lines.append(f"{key} {value}")
            for key, values in sorted(self._latencies.items()):
                if values:
                    lines.append(f"{key}_count {len(values)}")
                    lines.append(f"{key}_sum {sum(values):.4f}")
                    lines.append(f"{key}_avg {sum(values) / len(values):.4f}")
        return "\n".join(lines) + "\n"

    def _key(self, name: str, labels: dict[str, str] | None) -> str:
        if not labels:
            return name
        label_text = ",".join(f'{key}="{value}"' for key, value in sorted(labels.items()))
        return f"{name}{{{label_text}}}"


metrics = MetricsRegistry()

