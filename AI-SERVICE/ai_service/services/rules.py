from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class RuleDecision:
    label: str
    confidence: float
    reason: str


class ComplaintRuleEngine:
    category_rules: tuple[tuple[str, str, tuple[str, ...]], ...] = (
        ("Public Safety", "public-safety-keywords", ("fire", "accident", "electric shock", "violence", "danger")),
        ("Electricity Issue", "electricity-keywords", ("power cut", "power outage", "electricity", "current", "voltage", "transformer", "electric pole", "power supply")),
        ("Water Supply", "water-supply-keywords", ("water", "pipe", "leak", "tap", "drinking water", "borewell", "no water")),
        ("Road Damage", "road-damage-keywords", ("road", "pothole", "street damaged", "broken road", "damaged road")),
        ("Street Light", "street-light-keywords", ("street light", "streetlight", "lamp", "light not working", "light is not working")),
        ("Garbage", "garbage-keywords", ("garbage", "waste", "trash", "dump", "sanitation", "unclean")),
        ("Drainage", "drainage-keywords", ("drain", "drainage", "sewage", "sewer", "blocked drainage", "overflow")),
    )
    minor_priority_terms = ("small", "minor", "slight", "one streetlight", "single light", "few garbage")
    critical_priority_terms = ("fire", "accident", "electric shock", "severe injury", "collapsed", "gas leak")
    high_priority_terms = ("overflow", "sewage", "blocked road", "no drinking water", "danger", "urgent")

    def category(self, text: str) -> RuleDecision | None:
        normalized = text.lower()
        for label, reason, terms in self.category_rules:
            matches = sum(1 for term in terms if term in normalized)
            if matches >= 2:
                return RuleDecision(label, 0.96, reason)
            if matches == 1:
                return RuleDecision(label, 0.93, reason)
        return None

    def priority(self, text: str, category: str | None = None) -> RuleDecision | None:
        normalized = text.lower()
        if any(term in normalized for term in self.critical_priority_terms):
            return RuleDecision("High", 0.97, "critical-safety-keyword")
        if any(term in normalized for term in self.minor_priority_terms):
            return RuleDecision("Low", 0.86, "minor-issue-keyword")
        if category == "Street Light" and "one" in normalized:
            return RuleDecision("Low", 0.84, "single-streetlight-downgrade")
        if any(term in normalized for term in self.high_priority_terms):
            return RuleDecision("High", 0.88, "high-impact-keyword")
        return None
