from __future__ import annotations

import time
from contextlib import contextmanager
from typing import Iterator


def now_ms() -> float:
    return time.perf_counter() * 1000


@contextmanager
def elapsed_ms() -> Iterator[dict[str, float]]:
    started_at = now_ms()
    holder: dict[str, float] = {"ms": 0.0}
    try:
        yield holder
    finally:
        holder["ms"] = now_ms() - started_at

