"""Deterministic text preprocessing shared between training and inference."""

import re
from typing import Optional

PREPROCESSING_VERSION = "1.0.0"

_WHITESPACE_RE = re.compile(r"\s+")


def normalize_text(text: Optional[str]) -> str:
    """Safely convert null/whitespace text to normalized string."""
    if text is None:
        return ""
    if not isinstance(text, str):
        text = str(text)
    cleaned = text.strip()
    if not cleaned:
        return ""
    return _WHITESPACE_RE.sub(" ", cleaned)


def combine_title_and_text(title: Optional[str], text: Optional[str]) -> str:
    """Combine optional headline and body text consistently for training and inference."""
    norm_title = normalize_text(title)
    norm_text = normalize_text(text)
    if norm_title and norm_text:
        return f"{norm_title} . {norm_text}"
    return norm_title or norm_text
