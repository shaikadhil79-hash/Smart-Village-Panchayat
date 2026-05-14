from __future__ import annotations

import re


def normalize_text(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = re.sub(r"\s+", " ", value).strip()
    return cleaned or None


def build_text(*parts: str | None) -> str:
    return " ".join(part for part in (normalize_text(item) for item in parts) if part)


def clamp_chars(text: str, limit: int) -> tuple[str, bool]:
    cleaned = normalize_text(text) or ""
    if len(cleaned) <= limit:
        return cleaned, False
    return cleaned[:limit].rsplit(" ", 1)[0].strip(), True


def extractive_fallback_summary(text: str, max_words: int = 36) -> str:
    sentences = [part.strip() for part in re.split(r"(?<=[.!?])\s+", text) if part.strip()]
    candidate = " ".join(sentences[:2]) if len(sentences) > 1 else (sentences[0] if sentences else text)
    words = candidate.split()
    return " ".join(words[:max_words]).strip() + ("..." if len(words) > max_words else "")


def clean_summary_text(text: str, max_sentences: int = 2, max_words: int = 42) -> str:
    cleaned = normalize_text(text) or ""
    if not cleaned:
        return ""

    cleaned = re.sub(r"\b(\w+(?:\s+\w+){0,4})\b(?:\s+\1\b)+", r"\1", cleaned, flags=re.IGNORECASE)
    sentences = [part.strip(" ,;:") for part in re.split(r"(?<=[.!?])\s+", cleaned) if part.strip(" ,;:")]
    unique_sentences: list[str] = []
    seen: set[str] = set()
    for sentence in sentences:
        normalized = re.sub(r"[^a-z0-9]+", " ", sentence.lower()).strip()
        if normalized and normalized not in seen:
            seen.add(normalized)
            unique_sentences.append(sentence)
        if len(unique_sentences) >= max_sentences:
            break

    candidate = " ".join(unique_sentences) if unique_sentences else cleaned
    words = candidate.split()
    if len(words) > max_words:
        candidate = " ".join(words[:max_words]).rstrip(" ,;:")
        if not candidate.endswith((".", "!", "?")):
            candidate += "."
    elif candidate and not candidate.endswith((".", "!", "?")):
        candidate += "."
    return candidate
